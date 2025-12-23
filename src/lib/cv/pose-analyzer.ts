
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

function getAngle(landmarks: Landmark[], angleDef: AngleDefinition): number | null {
    const [p1Index, p2Index, p3Index] = angleDef.points;

    const p1 = landmarks[p1Index];
    const p2 = landmarks[p2Index];
    const p3 = landmarks[p3Index];

    if (p1 && p2 && p3 && p1.visibility > 0.5 && p2.visibility > 0.5 && p3.visibility > 0.5) {
        return calculateAngle(p1, p2, p3);
    }
    return null; // Return null if landmarks are not visible
}


function getMovementRanges(angleDef: AngleDefinition): { highRange: [number, number], lowRange: [number, number], highState: RepState, lowState: RepState } | null {
    if (angleDef.up && angleDef.down) return { highRange: angleDef.down, lowRange: angleDef.up, highState: 'DOWN', lowState: 'UP' };
    if (angleDef.raise && angleDef.lower) return { highRange: angleDef.lower, lowRange: angleDef.raise, highState: 'LOWER', lowState: 'RAISE' };
    if (angleDef.stand && angleDef.hinge) return { highRange: angleDef.stand, lowRange: angleDef.hinge, highState: 'STAND', lowState: 'HINGE' };
    if (angleDef.top && angleDef.bottom) return { highRange: angleDef.top, lowRange: angleDef.bottom, highState: 'TOP', lowState: 'BOTTOM' };
    if (angleDef.extend && angleDef.bend) return { highRange: angleDef.extend, lowRange: angleDef.bend, highState: 'EXTEND', lowState: 'BEND' };
    if (angleDef.hang && angleDef.pull) return { highRange: angleDef.hang, lowRange: angleDef.pull, highState: 'HANG', lowState: 'PULL' };
    if (angleDef.release && angleDef.pull) return { highRange: angleDef.release, lowRange: angleDef.pull, highState: 'RELEASE', lowState: 'PULL' };
    if (angleDef.push && angleDef.release) return { highRange: angleDef.release, lowRange: angleDef.push, highState: 'RELEASE', lowState: 'PUSH' };
     if (angleDef.up && angleDef.down) return { highRange: angleDef.down, lowRange: angleDef.up, highState: 'DOWN', lowState: 'UP' };
    return null;
}

function analyzeGenericExercise(exerciseSlug: string, landmarks: Landmark[], definition: ExerciseDefinition, allAngles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep going!';
    let speak = false;

    // --- 1. Form Validation ---
    for (const angleDef of definition.angles) {
        const angle = getAngle(landmarks, angleDef);

        if (angle === null) {
            return {
                formStatus: 'WRONG',
                feedback: `Body not fully visible for ${angleDef.name.replace(/_/g, ' ')} check.`,
                newRepCount: state.repCount,
                speak: true,
                angles: allAngles
            };
        }

        if (angleDef.good && !isBetween(angle, angleDef.good)) {
            formStatus = 'WRONG';
            feedback = `Fix your ${angleDef.name.replace(/_/g, ' ')}!`;
             if (shouldGiveFeedback(exerciseSlug)) speak = true;
             // Early exit if form is bad
             return { formStatus, feedback, newRepCount: state.repCount, speak, angles: allAngles };
        }
    }
    
    // Add specific form checks here, e.g., for bicep curls
    if (exerciseSlug.includes('curl')) {
        const leftShoulderAngle = allAngles.leftShoulder; 
        const rightShoulderAngle = allAngles.rightShoulder; 
        if (leftShoulderAngle > 45 || rightShoulderAngle > 45) { // Arbitrary threshold for swinging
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

        if (repRanges && angle !== null) {
            const { highRange, lowRange, highState, lowState } = repRanges;
            
            switch (state.repState) {
                case 'START':
                    if (isBetween(angle, highRange)) {
                        state.repState = highState;
                        feedback = `Begin by moving to the ${lowState.toLowerCase()} position.`;
                        if (shouldGiveFeedback(exerciseSlug)) speak = true;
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

            if (leftWrist && rightHip && leftHip && leftWrist.visibility > 0.5 && rightHip.visibility > 0.5 && leftHip.visibility > 0.5) {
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
                             if (shouldGiveFeedback(exerciseSlug)) speak = true;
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
  const allAngles = {
    leftElbow: calculateAngle(landmarks[11], landmarks[13], landmarks[15]),
    rightElbow: calculateAngle(landmarks[12], landmarks[14], landmarks[16]),
    leftKnee: calculateAngle(landmarks[23], landmarks[25], landmarks[27]),
    rightKnee: calculateAngle(landmarks[24], landmarks[26], landmarks[28]),
    leftHip: calculateAngle(landmarks[11], landmarks[23], landmarks[25]),
    rightHip: calculateAngle(landmarks[12], landmarks[24], landmarks[26]),
    leftShoulder: calculateAngle(landmarks[13], landmarks[11], landmarks[23]),
    rightShoulder: calculateAngle(landmarks[14], landmarks[12], landmarks[24]),
  };

  const defaultResult: PoseAnalysis = {
      formStatus: 'WRONG',
      feedback: 'Please make sure your body is fully visible.',
      newRepCount: getExerciseState(exerciseSlug).repCount,
      speak: false,
      angles: allAngles
  };

  if (!landmarks || landmarks.length === 0) {
      return defaultResult;
  }
  
  const exerciseDef = exerciseDefinitions[exerciseSlug as keyof typeof exerciseDefinitions];
  if (exerciseDef) {
    return analyzeGenericExercise(exerciseSlug, landmarks, exerciseDef, allAngles);
  }

  // Fallback if no definition found
  defaultResult.feedback = 'Exercise analysis not implemented yet.';
  return defaultResult;
}
