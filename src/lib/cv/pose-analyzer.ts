import type { Landmark } from '@mediapipe/tasks-vision';
import { calculateAngle } from './utils';

type FormStatus = 'GOOD' | 'WRONG';
type RepState = 'START' | 'DOWN' | 'UP' | 'END';

type PoseAnalysis = {
  formStatus: FormStatus;
  feedback: string;
  newRepCount: number;
  speak: boolean;
};

// Global state for demonstration purposes
let repCount = 0;
let repState: RepState = 'START';
let lastFeedbackTime = 0;
const FEEDBACK_COOLDOWN = 3000; // 3 seconds

function shouldGiveFeedback(): boolean {
  const now = Date.now();
  if (now - lastFeedbackTime > FEEDBACK_COOLDOWN) {
    lastFeedbackTime = now;
    return true;
  }
  return false;
}

// Dummy analysis function
export function analyzePose(exerciseSlug: string, landmarks: Landmark[]): PoseAnalysis {
  // Reset for new exercise
  if (repState === 'END') {
    repCount = 0;
    repState = 'START';
  }

  // This is a placeholder. In a real app, you'd have a switch statement
  // or a more sophisticated dispatcher to call the correct analysis function.
  // For now, we'll just use a simple bicep curl logic for demonstration.
  return analyzeBicepCurl(landmarks);
}

function analyzeBicepCurl(landmarks: Landmark[]): PoseAnalysis {
  const leftShoulder = landmarks[11];
  const leftElbow = landmarks[13];
  const leftWrist = landmarks[15];

  if (!leftShoulder || !leftElbow || !leftWrist) {
    return { formStatus: 'WRONG', feedback: 'Body not fully visible.', newRepCount: repCount, speak: false };
  }

  const elbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);

  let formStatus: FormStatus = 'GOOD';
  let feedback = 'Keep it up!';
  let speak = false;

  // Form check: Simple elbow flaring check (dummy)
  if (leftElbow.x < leftShoulder.x) {
    formStatus = 'WRONG';
    feedback = 'Keep your elbow tucked in!';
    if (shouldGiveFeedback()) speak = true;
  }

  // Rep counting state machine
  switch (repState) {
    case 'START':
      if (elbowAngle > 160) {
        repState = 'DOWN';
      }
      break;
    case 'DOWN':
      if (elbowAngle < 45) {
        repState = 'UP';
      }
      break;
    case 'UP':
      if (elbowAngle > 160) {
        repState = 'DOWN';
        repCount++;
        feedback = 'Good rep!';
        if (shouldGiveFeedback()) speak = true;
      }
      break;
  }

  return { formStatus, feedback, newRepCount: repCount, speak };
}

// In a real application, you would have more functions like this:
// function analyzeSquat(landmarks: Landmark[]): PoseAnalysis { ... }
// function analyzePlank(landmarks: Landmark[]): PoseAnalysis { ... }
