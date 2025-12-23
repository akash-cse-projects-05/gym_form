
'use client';

import type { Landmark } from '@mediapipe/tasks-vision';
import { calculateAngle } from './utils';
import { exerciseDefinitions, type ExerciseDefinition, type AngleDefinition } from './exercise-definitions';

type FormStatus = 'GOOD' | 'WRONG';
type RepState = 'START' | 'DOWN' | 'UP' | 'LEFT' | 'RIGHT' | 'PULL' | 'RELEASE' | 'HINGE' | 'STAND' | 'TOP' | 'BOTTOM' | 'EXTEND' | 'BEND' | 'RAISE' | 'LOWER' | 'PUSH' | 'HANG';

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
    const p1Index = angleDef.points[0];
    const p2Index = angleDef.points[1];
    const p3Index = angleDef.points[2];

    const p1 = landmarks[p1Index];
    const p2 = landmarks[p2Index];
    const p3 = landmarks[p3Index];

    if (p1 && p2 && p3 && p1.visibility > 0.5 && p2.visibility > 0.5 && p3.visibility > 0.5) {
        return calculateAngle(p1, p2, p3);
    }
    return 0; // Return 0 if landmarks are not visible
}


function getMovementRanges(angleDef: AngleDefinition): { highRange: [number, number], lowRange: [number, number], highState: RepState, lowState: RepState } | null {
    if (angleDef.up && angleDef.down) return { highRange: angleDef.down, lowRange: angleDef.up, highState: 'DOWN', lowState: 'UP' };
    if (angleDef.raise && angleDef.lower) return { highRange: angleDef.lower, lowRange: angleDef.raise, highState: 'LOWER', lowState: 'RAISE' };
    if (angleDef.stand && angleDef.hinge) return { highRange: angleDef.stand, lowRange: angleDef.hinge, highState: 'STAND', lowState: 'HINGE' };
    if (angleDef.top && angleDef.bottom) return { highRange: angleDef.top, lowRange: angleDef.bottom, highState: 'TOP', lowState: 'BOTTOM' };
    if (angleDef.extend && angleDef.bend) return { highRange: angleDef.extend, lowRange: angleDef.bend, highState: 'EXTEND', lowState: 'BEND' };
    if (angleDef.hang && angleDef.pull) return { highRange: angleDef.hang, lowRange: angleDef.pull, highState: 'HANG', lowState: 'PULL' };
    if (angleDef.release && angleDef.pull) return { highRange: angleDef.release, lowRange: angleDef.pull, highState: 'RELEASE', lowState: 'PULL' };
    if (angleDef.push && angleDef.release) return { highRange: angleDef.push, lowRange: angleDef.release, highState: 'PUSH', lowState: 'RELEASE' };
    return null;
}

function analyzeGenericExercise(exerciseSlug: string, landmarks: Landmark[], definition: ExerciseDefinition, allAngles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep going!';
    let speak = false;

    // --- 1. Form Validation ---
    for (const angleDef of definition.angles) {
        if (angleDef.good) {
            const angle = getAngle(landmarks, angleDef);
            if (!isBetween(angle, angleDef.good)) {
                formStatus = 'WRONG';
                feedback = `Fix your ${angleDef.name.replace(/_/g, ' ')}!`;
                 if (shouldGiveFeedback(exerciseSlug)) speak = true;
                 // Early exit if form is bad
                 return { formStatus, feedback, newRepCount: state.repCount, speak, angles: allAngles };
            }
        }
    }
    
    // Add specific form checks here, e.g., for bicep curls
    if (exerciseSlug.includes('curl')) {
        const shoulderAngle = allAngles.leftShoulder; // Check left shoulder
        if (shoulderAngle > 45) { // Arbitrary threshold for swinging
            formStatus = 'WRONG';
            feedback = "Don't swing your elbows";
            if (shouldGiveFeedback(exerciseSlug)) speak = true;
        }
    }


    // --- 2. Rep Counting (only if form is GOOD) ---
    if (formStatus === 'GOOD') {
        const primaryAngleDef = definition.angles[0]; // Assume first angle is primary for reps
        const angle = getAngle(landmarks, primaryAngleDef);
        const repRanges = getMovementRanges(primaryAngleDef);

        if (repRanges) {
            const { highRange, lowRange, highState, lowState } = repRanges;
            
            switch (state.repState) {
                case 'START':
                    if (isBetween(angle, highRange)) {
                        state.repState = highState;
                        feedback = `Begin by moving to the ${lowState.toLowerCase()} position.`;
                        speak = true;
                    }
                    break;
                case highState: // e.g., DOWN
                    if (isBetween(angle, lowRange)) {
                        state.repState = lowState;
                    }
                    break;
                case lowState: // e.g., UP
                    if (isBetween(angle, highRange)) {
                        state.repCount++;
                        state.repState = highState;
                        feedback = `Rep ${state.repCount}!`;
                        if (state.repCount > 0) speak = true; // Speak on every rep
                    }
                    break;
            }
        } else if (exerciseSlug === 'plank') {
            feedback = 'Holding strong!';
        } else if (exerciseSlug === 'russian-twist') {
            // This requires a different logic based on horizontal position, not just angles.
            const leftWrist = landmarks[15];
            const rightHip = landmarks[24];
            const leftHip = landmarks[23];

            if (leftWrist && rightHip && leftHip) {
                 const handsAreLeft = leftWrist.x < leftHip.x;
                 const handsAreRight = leftWrist.x > rightHip.x;

                 switch(state.repState) {
                     case 'START':
                     case 'RIGHT':
                         if(handsAreLeft) state.repState = 'LEFT';
                         break;
                     case 'LEFT':
                         if(handsAreRight) {
                             state.repState = 'RIGHT';
                             state.repCount++;
                             feedback = `Rep ${state.repCount}!`;
                             speak = true;
                         }
                         break;
                 }
            }
        }
    }


    // --- 3. Final Feedback ---
    if (formStatus === 'GOOD' && feedback === 'Keep going!' && Math.random() < 0.01 && !speak) {
        const encouragements = ["You've got this!", "Great form!", "Push through!"];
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
      feedback: 'Body not fully visible. Please ensure you are centered in the frame.',
      newRepCount: getExerciseState(exerciseSlug).repCount,
      speak: false,
      angles
  };

  if (!landmarks || landmarks.length === 0 || !landmarks.every(l => l && l.visibility > 0.5)) {
      return defaultResult;
  }

  const exerciseDef = exerciseDefinitions[exerciseSlug as keyof typeof exerciseDefinitions];
  if (exerciseDef) {
    return analyzeGenericExercise(exerciseSlug, landmarks, exerciseDef, angles);
  }

  // Fallback if no definition found
  defaultResult.feedback = 'Exercise analysis not implemented yet.';
  return defaultResult;
}
