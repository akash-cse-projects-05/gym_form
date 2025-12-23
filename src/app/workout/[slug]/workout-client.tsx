
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { Exercise } from '@/lib/exercises';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { speak } from '@/lib/tts';
import { generateVoiceCoachingPrompts } from '@/ai/flows/generate-voice-coaching-prompts';
import { Landmark, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { analyzePose } from '@/lib/cv/pose-analyzer';


type WorkoutStatus = 'starting' | 'running' | 'paused' | 'finished';

type Angles = {
    leftElbow: number;
    rightElbow: number;
    leftKnee: number;
    rightKnee: number;
    leftHip: number;
    rightHip: number;
    leftShoulder: number;
    rightShoulder: number;
}

export default function WorkoutClient({ exercise }: { exercise: Exercise }) {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastVideoTimeRef = useRef(-1);
  const animationFrameId = useRef<number>();
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
  const recordedLandmarksRef = useRef<Landmark[][]>([]);

  const [status, setStatus] = useState<WorkoutStatus>('starting');
  const [repCount, setRepCount] = useState(0);
  const [formStatus, setFormStatus] = useState<'GOOD' | 'WRONG'>('GOOD');
  const [feedback, setFeedback] = useState('Start when you are ready.');
  const [cameraReady, setCameraReady] = useState(false);
  const [angles, setAngles] = useState<Angles | null>(null);

  useEffect(() => {
    async function initialize() {
      try {
        const { PoseLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });
        poseLandmarkerRef.current = landmarker;

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener('loadeddata', () => {
              setCameraReady(true);
              setStatus('running');
            });
          }
        } else {
          throw new Error('getUserMedia not supported');
        }
      } catch (error) {
        console.error("Initialization error:", error);
        toast({
          title: "Error",
          description: "Could not initialize camera or pose detection models. Please check permissions and refresh.",
          variant: "destructive",
        });
        setStatus('finished');
      }
    }

    initialize();

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [toast]);

  useEffect(() => {
    let animFrameId: number;
    function gameLoop() {
        predictWebcam();
        animFrameId = requestAnimationFrame(gameLoop);
    }
    if (status === 'running' && cameraReady) {
        animFrameId = requestAnimationFrame(gameLoop);
    }
    return () => {
        if(animFrameId) {
            cancelAnimationFrame(animFrameId);
        }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, cameraReady]);


  const predictWebcam = () => {
    if (!videoRef.current || !poseLandmarkerRef.current || !canvasRef.current || videoRef.current.readyState < 2) {
      return;
    };

    const video = videoRef.current;
    if (video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      const startTimeMs = performance.now();
      poseLandmarkerRef.current.detectForVideo(video, startTimeMs, (result) => {
        const canvas = canvasRef.current!;
        const canvasCtx = canvas.getContext("2d")!;
        const drawingUtils = new DrawingUtils(canvasCtx);
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

        if (result.landmarks && result.landmarks.length > 0) {
          const landmarks = result.landmarks[0];
          recordedLandmarksRef.current.push(landmarks);
          
          const analysis = analyzePose(exercise.slug, landmarks);
          setRepCount(analysis.newRepCount);
          setFormStatus(analysis.formStatus);
          setFeedback(analysis.feedback);
          setAngles(analysis.angles);
          
          if (analysis.speak) {
            speak(analysis.feedback);
            generateVoiceCoachingPrompts({ exerciseName: exercise.name, formStatus: analysis.formStatus, repCount: analysis.newRepCount })
              .then(res => speak(res.prompt))
              .catch(console.error);
          }

          // Draw skeleton
          drawingUtils.drawLandmarks(landmarks, {
            radius: (data) => DrawingUtils.lerp(data.from!.z, -0.15, 0.1, 5, 1),
            color: analysis.formStatus === 'GOOD' ? '#00BCD4' : '#FF2C2C',
          });
          drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
             color: analysis.formStatus === 'GOOD' ? 'white' : '#FF2C2C',
          });
        }
      });
    }
  };

  const finishWorkout = () => {
    setStatus('finished');
    if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    
    const landmarkData = JSON.stringify(recordedLandmarksRef.current);
    sessionStorage.setItem('workoutLandmarks', landmarkData);

    router.push(`/summary/${exercise.slug}?reps=${repCount}`);
  };

  const AngleDisplay = ({ label, value }: { label: string; value: number | undefined }) => (
    <div className="bg-background/50 backdrop-blur-sm p-2 rounded-md">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">{value !== undefined ? `${value.toFixed(0)}°` : 'N/A'}</p>
    </div>
  );

  return (
    <div className="relative w-screen h-screen bg-black flex items-center justify-center overflow-hidden">
      <video ref={videoRef} className="absolute top-0 left-0 w-full h-full object-cover" autoPlay playsInline muted />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/80 via-black/20 to-black/80" />

      {!cameraReady && (
        <div className="z-20 text-center text-white">
          <p className="text-2xl font-semibold">Initializing Camera...</p>
          <Progress value={50} className="w-64 mt-4" />
        </div>
      )}

      <div className="absolute top-6 left-6 z-20">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">{exercise.name}</h1>
      </div>

      {angles && (
        <div className="absolute top-20 left-6 z-20 text-white grid grid-cols-2 gap-2">
            <AngleDisplay label="L Elbow" value={angles.leftElbow} />
            <AngleDisplay label="R Elbow" value={angles.rightElbow} />
            <AngleDisplay label="L Shoulder" value={angles.leftShoulder} />
            <AngleDisplay label="R Shoulder" value={angles.rightShoulder} />
            <AngleDisplay label="L Hip" value={angles.leftHip} />
            <AngleDisplay label="R Hip" value={angles.rightHip} />
            <AngleDisplay label="L Knee" value={angles.leftKnee} />
            <AngleDisplay label="R Knee" value={angles.rightKnee} />
        </div>
      )}
      
      <div className="absolute top-6 right-6 z-20 flex gap-4">
        <Button size="icon" variant="destructive" onClick={() => router.push('/dashboard')}>
            <X />
        </Button>
      </div>

      <div className="absolute bottom-6 left-6 right-6 z-20 flex flex-col items-center gap-6">
        <Card className="bg-background/70 backdrop-blur-md border-0 w-full max-w-4xl">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">REPS</p>
              <p className="text-6xl font-extrabold text-white">{repCount}</p>
            </div>
            <div className="text-center w-1/2">
                <Badge variant={formStatus === 'GOOD' ? 'default' : 'destructive'} className="mb-2 bg-accent text-accent-foreground">
                    {formStatus === 'GOOD' ? <CheckCircle className="mr-2" /> : <AlertCircle className="mr-2" />}
                    {formStatus}
                </Badge>
                <p className="text-lg font-semibold text-white truncate">{feedback}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">STATUS</p>
              <p className="text-2xl font-bold text-green-400 capitalize">{status}</p>
            </div>
          </CardContent>
        </Card>
        
        <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-12 py-6 text-lg" onClick={finishWorkout}>
          Finish Workout
        </Button>
      </div>
    </div>
  );
}
