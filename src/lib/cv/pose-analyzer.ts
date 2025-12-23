
import type { Landmark } from '@mediapipe/tasks-vision';
import { calculateAngle } from './utils';
import { exerciseDefinitions, type ExerciseDefinition, type AngleDefinition } from './exercise-definitions';

type FormStatus = 'GOOD' | 'WRONG';
type RepState = 'START' | 'DOWN' | 'UP' | 'LEFT' | 'RIGHT';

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

function getRepRanges(angleDef: AngleDefinition): { highRange: [number, number], lowRange: [number, number] } | null {
    if (angleDef.up && angleDef.down) return { highRange: angleDef.down, lowRange: angleDef.up };
    if (angleDef.raise && angleDef.lower) return { highRange: angleDef.raise, lowRange: angleDef.lower };
    if (angleDef.stand && angleDef.hinge) return { highRange: angleDef.stand, lowRange: angleDef.hinge };
    if (angleDef.top && angleDef.bottom) return { highRange: angleDef.top, lowRange: angleDef.bottom };
    if (angleDef.extend && angleDef.bend) return { highRange: angleDef.extend, lowRange: angleDef.bend };
    if (angleDef.hang && angleDef.pull) return { highRange: angleDef.hang, lowRange: angleDef.pull };
    if (angleDef.release && angleDef.pull) return { highRange: angleDef.release, lowRange: angleDef.pull };
    if (angleDef.push && angleDef.release) return { highRange: angleDef.push, lowRange: angleDef.release };
    return null;
}

function analyzeGenericExercise(exerciseSlug: string, landmarks: Landmark[], definition: ExerciseDefinition, allAngles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const primaryAngleDef = definition.angles[0];

    const [p1, p2, p3] = primaryAngleDef.points;
    const angle = calculateAngle(landmarks[p1], landmarks[p2], landmarks[p3]);

    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep going!';
    let speak = false;

    const repRanges = getRepRanges(primaryAngleDef);

    if (repRanges) {
        const { highRange, lowRange } = repRanges;
        switch (state.repState) {
            case 'START':
            case 'UP':
                if (isBetween(angle, highRange)) {
                    state.repState = 'DOWN';
                }
                break;
            case 'DOWN':
                if (isBetween(angle, lowRange)) {
                    state.repState = 'UP';
                    state.repCount++;
                    feedback = `Rep ${state.repCount}!`;
                    if (shouldGiveFeedback(exerciseSlug)) speak = true;
                }
                break;
        }
    } else if (exerciseSlug === 'plank') {
        const bodyAlignmentDef = definition.angles.find(a => a.name === 'body_alignment');
        if (bodyAlignmentDef) {
            const [p1, p2, p3] = bodyAlignmentDef.points;
            const bodyAngle = calculateAngle(landmarks[p1], landmarks[p2], landmarks[p3]);
            if (bodyAlignmentDef.good && !isBetween(bodyAngle, bodyAlignmentDef.good)) {
                formStatus = 'WRONG';
                feedback = 'Keep your body straight!';
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            } else {
                formStatus = 'GOOD';
                feedback = 'Holding strong!';
            }
        }
    } else if (exerciseSlug === 'russian-twist') {
        const nose = landmarks[0];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        const midpoint = { x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2, z: 0, visibility: 1 };
        const torsoAngle = Math.atan2(nose.y - midpoint.y, nose.x - midpoint.x) * 180 / Math.PI;

        const leftWrist = landmarks[15];
        const rightWrist = landmarks[16];

        const handsAreLeft = (leftWrist.x < midpoint.x && rightWrist.x < midpoint.x);
        const handsAreRight = (leftWrist.x > midpoint.x && rightWrist.x > midpoint.x);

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

    // Generic form checks can be added here
    if (definition.angles.find(a => a.name === 'body_alignment')) {
        const bodyAlignmentDef = definition.angles.find(a => a.name === 'body_alignment')!;
        const [p1_body, p2_body, p3_body] = bodyAlignmentDef.points;
        const bodyAngle = calculateAngle(landmarks[p1_body], landmarks[p2_body], landmarks[p3_body]);
        if (bodyAlignmentDef.good && !isBetween(bodyAngle, bodyAlignmentDef.good)) {
            formStatus = 'WRONG';
            feedback = 'Keep your body straight.';
            if(shouldGiveFeedback(exerciseSlug)) speak = true;
        }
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
      feedback: 'Body not fully visible.',
      newRepCount: getExerciseState(exerciseSlug).repCount,
      speak: false,
      angles
  };

  if (!landmarks || landmarks.length === 0) {
      return defaultResult;
  }

  const exerciseDef = exerciseDefinitions[exerciseSlug];
  if (exerciseDef) {
    return analyzeGenericExercise(exerciseSlug, landmarks, exerciseDef, angles);
  }

  // Fallback for exercises not in the JSON
  return {
    formStatus: 'WRONG',
    feedback: 'Exercise analysis not implemented.',
    newRepCount: getExerciseState(exerciseSlug).repCount,
    speak: false,
    angles
  };
}
