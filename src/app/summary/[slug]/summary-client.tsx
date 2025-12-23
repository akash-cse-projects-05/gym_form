'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, Share2, Home } from 'lucide-react';
import {
  providePersonalizedWorkoutFeedback,
} from '@/ai/flows/provide-personalized-workout-feedback';
import type { Landmark } from '@mediapipe/tasks-vision';

type SummaryClientProps = {
  exerciseName: string;
  repCount: number;
};

export default function SummaryClient({ exerciseName, repCount }: SummaryClientProps) {
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function getFeedback() {
      try {
        setLoading(true);

        const landmarkDataString = sessionStorage.getItem('workoutLandmarks');
        const landmarks: Landmark[][] = landmarkDataString ? JSON.parse(landmarkDataString) : [];

        // For now, we'll just use a simple form status.
        // A real implementation could analyze the landmarks to generate this.
        const formStatus = "GOOD"; 
        
        // Similarly, generate some specific feedback based on landmarks if needed.
        // This is a simplified example.
        const specificFeedback = landmarks.length > 0 
          ? ["Great pace!", "Slight wobble on the last few reps." ] 
          : ["No specific form data captured."];

        const workoutData = {
          exerciseName,
          repCount,
          formStatus,
          specificFeedback
        };
        
        const result = await providePersonalizedWorkoutFeedback(workoutData);
        setFeedback(result.feedback);

      } catch (err) {
        console.error(err);
        setError('Could not generate AI feedback. Please try again later.');
      } finally {
        setLoading(false);
        // Clean up session storage
        sessionStorage.removeItem('workoutLandmarks');
      }
    }

    getFeedback();
  }, [exerciseName, repCount]);

  return (
    <>
      <Card className="mt-10">
        <CardHeader className="flex flex-row items-center gap-4">
          <Bot className="w-8 h-8 text-primary" />
          <CardTitle>AI Coach Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          )}
          {error && <p className="text-destructive">{error}</p>}
          {!loading && !error && (
            <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{feedback}</p>
          )}
        </CardContent>
      </Card>

      <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
        <Button size="lg" asChild>
          <Link href="/dashboard"><Home className="mr-2"/> Back to Dashboard</Link>
        </Button>
        <Button size="lg" variant="outline">
          <Share2 className="mr-2"/> Share Workout
        </Button>
      </div>
    </>
  );
}
