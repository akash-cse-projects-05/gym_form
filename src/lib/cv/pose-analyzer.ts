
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

    // Check visibility before calculating
    if (landmarks[p1Index]?.visibility < 0.5 || landmarks[p2Index]?.visibility < 0.5 || landmarks[p3Index]?.visibility < 0.5) {
        return null; // Return null if any landmark for the angle is not visible
    }

    const p1 = landmarks[p1Index];
    const p2 = landmarks[p2Index];
    const p3 = landmarks[p3Index];

    return calculateAngle(p1, p2, p3);
}


function getMovementRanges(angleDef: AngleDefinition): { highRange: [number, number], lowRange: [number, number], highState: RepState, lowState: RepState } | null {
    if (angleDef.up && angleDef.down) return { highRange: angleDef.down, lowRange: angleDef.up, highState: 'DOWN', lowState: 'UP' };
    if (angleDef.raise && angleDef.lower) return { highRange: angleDef.lower, lowRange: angleDef.raise, highState: 'LOWER', lowState: 'RAISE' };
    if (angleDef.stand && angleDef.hinge) return { highRange: angleDef.stand, lowRange: angleDef.hinge, highState: 'STAND', lowState: 'HINGE' };
    if (angleDef.top && angleDef.bottom) return { highRange: angleDef.top, lowRange: angleDef.bottom, highState: 'TOP', lowState: 'BOTTOM' };
    if (angleDef.extend && angleDef.bend) return { highRange: angleDef.extend, lowRange: angleDef.bend, highState: 'EXTEND', lowState: 'BEND' };
    if (angleDef.hang && angleDef.pull) return { highRange: angleDef.hang, lowRange: angleDef.pull, highState: 'HANG', lowState: 'PULL' };
    if (angleDef.release && angleDef.pull) return { highRange: angleDef.release, lowRange: angleDef.pull, highState: 'RELEASE', lowState: 'PULL' };
    if (angleDef.push && angleDef.release) return { highRange: angleDef.push, lowRange: angleDef.release, highState: 'PUSH', lowState: 'RELEASE' }; // Corrected for Tricep Pushdown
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
            // Don't immediately fail. Let the rep counter handle the state.
            // But provide feedback if we can't see the user.
            return {
                formStatus: 'WRONG',
                feedback: `Body not fully visible for ${angleDef.name.replace(/_/g, ' ')} check.`,
                newRepCount: state.repCount,
                speak: shouldGiveFeedback(exerciseSlug),
                angles: allAngles
            };
        }

        if (angleDef.good && !isBetween(angle, angleDef.good)) {
            formStatus = 'WRONG';
            feedback = `Fix your ${angleDef.name.replace(/_/g, ' ')}! Keep it straight.`;
             if (shouldGiveFeedback(exerciseSlug)) speak = true;
             // Early exit if form is bad
             return { formStatus, feedback, newRepCount: state.repCount, speak, angles: allAngles };
        }
    }
    
    // Add specific form checks here
    if (exerciseSlug.includes('curl')) {
        const leftShoulderAngle = allAngles.leftShoulder; 
        const rightShoulderAngle = allAngles.rightShoulder; 
        if (leftShoulderAngle > 30 || rightShoulderAngle > 30) {
            formStatus = 'WRONG';
            feedback = "Don't swing your elbows";
            if (shouldGiveFeedback(exerciseSlug)) speak = true;
        }
    }


    // --- 2. Rep Counting (only if form is GOOD) ---
    if (formStatus === 'GOOD') {
        // Use average of left and right for bilateral movements
        const primaryAngleDef = definition.angles[0]; 
        const leftAngleDef = primaryAngleDef;
        const rightAngleDef = { ...primaryAngleDef, points: primaryAngleDef.points.map(p => p % 2 === 1 ? p + 1 : p) as [number, number, number]};
        
        let leftAngle = getAngle(landmarks, leftAngleDef);
        let rightAngle = getAngle(landmarks, rightAngleDef);
        
        // Handle single side definitions like in deadlift
        if(rightAngle === null && leftAngle !== null) rightAngle = leftAngle;
        if(leftAngle === null && rightAngle !== null) leftAngle = rightAngle;

        const angle = (leftAngle !== null && rightAngle !== null) ? (leftAngle + rightAngle) / 2 : null;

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
      if (shouldGiveFeedback(exerciseSlug)) defaultResult.speak = true;
      return defaultResult;
  }
  
  const exerciseDef = exerciseDefinitions[exerciseSlug as keyof typeof exerciseDefinitions];
  if (exerciseDef) {
    return analyzeGenericExercise(exerciseSlug, landmarks, exerciseDef, allAngles);
  }

  // Fallback if no definition found
  defaultResult.feedback = 'Exercise analysis not implemented yet.';
  if (shouldGiveFeedback(exerciseSlug)) defaultResult.speak = true;
  return defaultResult;
}
