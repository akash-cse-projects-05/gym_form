'use client';

import type { Landmark } from '@mediapipe/tasks-vision';
import { calculateAngle } from './utils';
import { exerciseDefinitions, type ExerciseDefinition, type AngleDefinition } from './exercise-definitions';

type FormStatus = 'GOOD' | 'WRONG';
type RepState = 'START' | 'DOWN' | 'UP' | 'LEFT' | 'RIGHT' | 'PULL' | 'RELEASE' | 'HINGE' | 'STAND' | 'TOP' | 'BOTTOM' | 'EXTEND' | 'BEND' | 'RAISE' | 'LOWER' | 'PUSH';

type PoseAnalysis = {
  formStatus: FormStatus;
  feedback: string;
  newRepCount: number;
  speak: boolean;
  angles: {
    leftElbow: number;
    rightElbow: number;
    leftKnee: number;
    rightKnee: number;
    leftHip: number;
    rightHip: number;
    leftShoulder: number;
    rightShoulder: number;
  };
};

type ExerciseState = {
    repCount: number;
    repState: RepState;
    lastFeedbackTime: number;
}

// In-memory state for each exercise. This will reset on page refresh.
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

function isBetween(value: number, range: [number, number]): boolean {
  return value >= range[0] && value <= range[1];
}

function getAngle(landmarks: Landmark[], angleDef: AngleDefinition): number {
    const [p1, p2, p3] = angleDef.points;
    if (landmarks.length > Math.max(p1,p2,p3)) {
         return calculateAngle(landmarks[p1], landmarks[p2], landmarks[p3]);
    }
    return 0;
}

function getMovementRanges(angleDef: AngleDefinition): { highRange: [number, number], lowRange: [number, number], highState: RepState, lowState: RepState } | null {
    if (angleDef.up && angleDef.down) return { highRange: angleDef.down, lowRange: angleDef.up, highState: 'DOWN', lowState: 'UP' };
    if (angleDef.raise && angleDef.lower) return { highRange: angleDef.raise, lowRange: angleDef.lower, highState: 'RAISE', lowState: 'LOWER' };
    if (angleDef.stand && angleDef.hinge) return { highRange: angleDef.stand, lowRange: angleDef.hinge, highState: 'STAND', lowState: 'HINGE' };
    if (angleDef.top && angleDef.bottom) return { highRange: angleDef.top, lowRange: angleDef.bottom, highState: 'TOP', lowState: 'BOTTOM' };
    if (angleDef.extend && angleDef.bend) return { highRange: angleDef.extend, lowRange: angleDef.bend, highState: 'EXTEND', lowState: 'BEND' };
    if (angleDef.hang && angleDef.pull) return { highRange: angleDef.hang, lowRange: angleDef.pull, highState: 'PULL', lowState: 'UP' };
    if (angleDef.release && angleDef.pull) return { highRange: angleDef.release, lowRange: angleDef.pull, highState: 'RELEASE', lowState: 'PULL' };
    if (angleDef.push && angleDef.release) return { highRange: angleDef.push, lowRange: angleDef.release, highState: 'PUSH', lowState: 'RELEASE' };
    return null;
}

function analyzeGenericExercise(exerciseSlug: string, landmarks: Landmark[], definition: ExerciseDefinition, allAngles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep going!';
    let speak = false;

    // --- Form Validation ---
    for (const angleDef of definition.angles) {
        if (angleDef.good) {
            const angle = getAngle(landmarks, angleDef);
            if (!isBetween(angle, angleDef.good)) {
                formStatus = 'WRONG';
                feedback = `Fix your ${angleDef.name.replace(/_/g, ' ')}!`;
                 if (shouldGiveFeedback(exerciseSlug)) speak = true;
                 return { formStatus, feedback, newRepCount: state.repCount, speak, angles: allAngles };
            }
        }
    }


    // --- Rep Counting ---
    const primaryAngleDef = definition.angles[0]; // Assume first angle is for reps
    const angle = getAngle(landmarks, primaryAngleDef);
    const repRanges = getMovementRanges(primaryAngleDef);

    if (repRanges) {
        const { highRange, lowRange, highState, lowState } = repRanges;
        
        switch (state.repState) {
            case 'START':
                // Transition to the initial high-range state (e.g., 'DOWN' for curls)
                 if (isBetween(angle, highRange)) {
                    state.repState = highState;
                }
                break;
            case highState:
                 if (formStatus === 'GOOD' && isBetween(angle, lowRange)) {
                    state.repState = lowState;
                }
                break;
            case lowState:
                 if (formStatus === 'GOOD' && isBetween(angle, highRange)) {
                    state.repCount++;
                    state.repState = highState;
                    feedback = `Rep ${state.repCount}!`;
                    if (state.repCount % 5 === 0) { // Give feedback every 5 reps
                        if (shouldGiveFeedback(exerciseSlug)) speak = true;
                    }
                }
                break;
        }
    } else if (exerciseSlug === 'plank') {
        feedback = 'Holding strong!'; // Plank is continuous
    } else if (exerciseSlug === 'russian-twist') {
        const leftWrist = landmarks[15];
        const rightHip = landmarks[24];
        const leftHip = landmarks[23];

        const handsAreLeft = leftWrist.x < leftHip.x;
        const handsAreRight = leftWrist.x > rightHip.x;

        switch(state.repState) {
            case 'START':
            case 'RIGHT':
                if(handsAreLeft) {
                    state.repState = 'LEFT';
                }
                break;
            case 'LEFT':
                if(handsAreRight) {
                    state.repState = 'RIGHT';
                    state.repCount++;
                    feedback = `Rep ${state.repCount}!`;
                    if (shouldGiveFeedback(exerciseSlug)) speak = true;
                }
                break;
        }
    }

    if (formStatus === 'GOOD' && feedback === 'Keep going!' && Math.random() < 0.01) {
        const encouragements = ["You've got this!", "Great form!", "Push through!", "Almost there!"];
        feedback = encouragements[Math.floor(Math.random() * encouragements.length)];
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles: allAngles };
}


export function analyzePose(exerciseSlug: string, landmarks: Landmark[]): PoseAnalysis {
  const leftShoulder = landmarks[11];
  const leftElbow = landmarks[13];
  const leftWrist = landmarks[15];
  const rightShoulder = landmarks[12];
  const rightElbow = landmarks[14];
  const rightWrist = landmarks[16];
  const leftHip = landmarks[23];
  const leftKnee = landmarks[25];
  const leftAnkle = landmarks[27];
  const rightHip = landmarks[24];
  const rightKnee = landmarks[26];
  const rightAnkle = landmarks[28];

  const angles = {
    leftElbow: calculateAngle(leftShoulder, leftElbow, leftWrist),
    rightElbow: calculateAngle(rightShoulder, rightElbow, rightWrist),
    leftKnee: calculateAngle(leftHip, leftKnee, leftAnkle),
    rightKnee: calculateAngle(rightHip, rightKnee, rightAnkle),
    leftHip: calculateAngle(leftShoulder, leftHip, leftKnee),
    rightHip: calculateAngle(rightShoulder, rightHip, rightKnee),
    leftShoulder: calculateAngle(leftElbow, leftShoulder, leftHip),
    rightShoulder: calculateAngle(rightElbow, rightShoulder, rightHip),
  };

  const defaultResult: PoseAnalysis = {
      formStatus: 'WRONG',
      feedback: 'Body not fully visible or exercise not found.',
      newRepCount: getExerciseState(exerciseSlug).repCount,
      speak: false,
      angles
  };

  if (!landmarks || landmarks.length === 0) {
      return defaultResult;
  }

  const exerciseDef = exerciseDefinitions[exerciseSlug as keyof typeof exerciseDefinitions];
  if (exerciseDef) {
    return analyzeGenericExercise(exerciseSlug, landmarks, exerciseDef, angles);
  }

  return defaultResult;
}