import type { Landmark } from '@mediapipe/tasks-vision';
import { calculateAngle } from './utils';

type FormStatus = 'GOOD' | 'WRONG';
type RepState = 'START' | 'DOWN' | 'UP';

type PoseAnalysis = {
  formStatus: FormStatus;
  feedback: string;
  newRepCount: number;
  speak: boolean;
};

type ExerciseState = {
    repCount: number;
    repState: RepState;
    lastFeedbackTime: number;
}

const exerciseStates: { [key: string]: ExerciseState } = {};

const FEEDBACK_COOLDOWN = 3000; // 3 seconds

function getExerciseState(exerciseSlug: string): ExerciseState {
    if (!exerciseStates[exerciseSlug]) {
        exerciseStates[exerciseSlug] = {
            repCount: 0,
            repState: 'START',
            lastFeedbackTime: 0
        };
    }
    return exerciseStates[exerciseSlug];
}


function shouldGiveFeedback(exerciseSlug: string): boolean {
  const state = getExerciseState(exerciseSlug);
  const now = Date.now();
  if (now - state.lastFeedbackTime > FEEDBACK_COOLDOWN) {
    state.lastFeedbackTime = now;
    return true;
  }
  return false;
}

// Dummy analysis function
export function analyzePose(exerciseSlug: string, landmarks: Landmark[]): PoseAnalysis {
  // This is a placeholder. In a real app, you'd have a switch statement
  // or a more sophisticated dispatcher to call the correct analysis function.
  // For now, we'll just use a simple bicep curl logic for demonstration for all exercises.
  return analyzeGenericRep(exerciseSlug, landmarks);
}

function analyzeGenericRep(exerciseSlug: string, landmarks: Landmark[]): PoseAnalysis {
  const state = getExerciseState(exerciseSlug);

  const leftShoulder = landmarks[11];
  const leftElbow = landmarks[13];
  const leftWrist = landmarks[15];
  const rightShoulder = landmarks[12];
  const rightElbow = landmarks[14];
  const rightWrist = landmarks[16];

  if (!leftShoulder || !leftElbow || !leftWrist || !rightShoulder || !rightElbow || !rightWrist) {
    return { formStatus: 'WRONG', feedback: 'Body not fully visible.', newRepCount: state.repCount, speak: false };
  }

  // Use average of both arms for more robust detection
  const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
  const rightElbowAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
  const elbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

  let formStatus: FormStatus = 'GOOD';
  let feedback = 'Keep it up!';
  let speak = false;

  // Form check: Simple elbow flaring check (dummy)
  if (leftElbow.x < leftShoulder.x || rightElbow.x > rightShoulder.x) {
    formStatus = 'WRONG';
    feedback = 'Keep your elbows tucked in!';
    if (shouldGiveFeedback(exerciseSlug)) speak = true;
  }

  // Rep counting state machine
  switch (state.repState) {
    case 'START':
      if (elbowAngle > 160) {
        state.repState = 'DOWN';
        feedback = 'Ready. Start your first rep.';
        speak = true;
      }
      break;
    case 'DOWN':
      if (elbowAngle < 60) { // More lenient angle for UP
        state.repState = 'UP';
      }
      break;
    case 'UP':
      if (elbowAngle > 160) { // Return to start position
        state.repState = 'DOWN';
        state.repCount++;
        feedback = `Rep ${state.repCount} complete!`;
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
      }
      break;
  }

  return { formStatus, feedback, newRepCount: state.repCount, speak };
}

// In a real application, you would have more functions like this:
// function analyzeSquat(landmarks: Landmark[]): PoseAnalysis { ... }
// function analyzePlank(landmarks: Landmark[]): PoseAnalysis { ... }
