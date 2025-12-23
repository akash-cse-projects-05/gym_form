
import type { Landmark } from '@mediapipe/tasks-vision';
import { calculateAngle } from './utils';

type FormStatus = 'GOOD' | 'WRONG';
type RepState = 'START' | 'DOWN' | 'UP' | 'MIDDLE' | 'LEFT' | 'RIGHT';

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

  if (exerciseSlug.includes('curl')) {
    return analyzeBicepCurl(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('press')) {
    return analyzePress(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('squat')) {
    return analyzeSquat(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('russian-twist')) {
    return analyzeRussianTwist(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('chest-fly')) {
    return analyzeChestFly(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('deadlift')) {
    return analyzeDeadlift(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('lateral-raise')) {
    return analyzeLateralRaise(exerciseSlug, landmarks, angles);
  } else if (exerciseSlug.includes('push-up')) {
    return analyzePushUp(exerciseSlug, landmarks, angles);
  }


  // Fallback to generic rep counting if no specific analysis is available
  return analyzeGenericRep(exerciseSlug, landmarks, angles);
}

function analyzeBicepCurl(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);

    const elbowAngle = (angles.leftElbow + angles.rightElbow) / 2;
    const leftElbow = landmarks[13];
    const leftShoulder = landmarks[11];
    const rightElbow = landmarks[14];
    const rightShoulder = landmarks[12];

    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep it up!';
    let speak = false;

    // Form check: Elbows should not move too far from the body
    if (leftElbow.x < leftShoulder.x - 0.1 || rightElbow.x > rightShoulder.x + 0.1) {
        formStatus = 'WRONG';
        feedback = 'Keep your elbows tucked in!';
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
    }

    switch (state.repState) {
        case 'START':
        case 'UP':
            if (elbowAngle > 160) {
                state.repState = 'DOWN';
            }
            break;
        case 'DOWN':
            if (elbowAngle < 60) {
                state.repState = 'UP';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzePress(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const elbowAngle = (angles.leftElbow + angles.rightElbow) / 2;
    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Push through!';
    let speak = false;

    switch (state.repState) {
        case 'START':
        case 'UP':
            if (elbowAngle < 100) {
                state.repState = 'DOWN';
            }
            break;
        case 'DOWN':
            if (elbowAngle > 160) {
                state.repState = 'UP';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzeSquat(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const kneeAngle = (angles.leftKnee + angles.rightKnee) / 2;
    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Good depth!';
    let speak = false;

    // Form Check: Knees collapsing inward (very simplified)
    const leftKnee = landmarks[25];
    const rightKnee = landmarks[26];
    if (rightKnee.x - leftKnee.x < 0.1) {
      formStatus = 'WRONG';
      feedback = 'Keep your knees out!';
      if(shouldGiveFeedback(exerciseSlug)) speak = true;
    }


    switch (state.repState) {
        case 'START':
        case 'UP':
            if (kneeAngle > 160) {
              state.repState = 'MIDDLE'; // Standing straight
            }
            break;
        case 'MIDDLE':
             if (kneeAngle < 100) {
                state.repState = 'DOWN';
            }
            break;
        case 'DOWN':
            if (kneeAngle > 160) {
                state.repState = 'UP';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzeRussianTwist(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
  const state = getExerciseState(exerciseSlug);
  const leftWrist = landmarks[15];
  const rightWrist = landmarks[16];
  const nose = landmarks[0];

  let formStatus: FormStatus = 'GOOD';
  let feedback = 'Twist your core!';
  let speak = false;
  
  const twistThreshold = 0.2;

  switch (state.repState) {
    case 'START':
    case 'LEFT':
      if (rightWrist.x > nose.x + twistThreshold) {
        state.repState = 'RIGHT';
      }
      break;
    case 'RIGHT':
      if (leftWrist.x < nose.x - twistThreshold) {
        state.repState = 'LEFT';
        state.repCount++;
        feedback = `Rep ${state.repCount}!`;
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
      }
      break;
  }
  return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzeChestFly(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const shoulderAngle = (angles.leftShoulder + angles.rightShoulder) / 2;

    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Squeeze your chest!';
    let speak = false;

    // Form check: Keep a slight bend in the elbows
    if (angles.leftElbow < 140 || angles.rightElbow < 140) {
        formStatus = 'WRONG';
        feedback = 'Keep your arms straighter.';
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
    }

    switch (state.repState) {
        case 'START': // Arms open
        case 'UP':
            if (shoulderAngle < 30) { 
                state.repState = 'DOWN'; // Arms closed
            }
            break;
        case 'DOWN':
            if (shoulderAngle > 70) {
                state.repState = 'UP';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzeDeadlift(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const hipAngle = (angles.leftHip + angles.rightHip) / 2;
    const kneeAngle = (angles.leftKnee + angles.rightKnee) / 2;

    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep your back straight!';
    let speak = false;

    // Basic form check: Ensure back is relatively straight (hip angle is primary mover)
    // This is a simplified check. A proper one would involve checking spine landmarks.
    if (kneeAngle < 150 && hipAngle > 140) {
        formStatus = 'WRONG';
        feedback = 'Hinge at your hips more.';
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
    }

    switch (state.repState) {
        case 'START': // Standing up
        case 'UP':
            if (hipAngle < 100 && kneeAngle < 150) { 
                state.repState = 'DOWN'; // Reached bottom
            }
            break;
        case 'DOWN':
            if (hipAngle > 160 && kneeAngle > 160) {
                state.repState = 'UP';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzeLateralRaise(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const shoulderAngle = (angles.leftShoulder + angles.rightShoulder) / 2;
    
    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Control the movement.';
    let speak = false;

    if (angles.leftElbow < 150 || angles.rightElbow < 150) {
        formStatus = 'WRONG';
        feedback = 'Keep your arms straighter.';
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
    }

    switch (state.repState) {
        case 'START': // Arms down
        case 'DOWN':
            if (shoulderAngle > 60) { 
                state.repState = 'UP'; // Arms raised
            }
            break;
        case 'UP':
            if (shoulderAngle < 30) {
                state.repState = 'DOWN';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }
    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}

function analyzePushUp(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
    const state = getExerciseState(exerciseSlug);
    const elbowAngle = (angles.leftElbow + angles.rightElbow) / 2;
    const hipAngle = (angles.leftHip + angles.rightHip) / 2;

    let formStatus: FormStatus = 'GOOD';
    let feedback = 'Keep your body straight.';
    let speak = false;

    if (hipAngle < 160) {
        formStatus = 'WRONG';
        feedback = 'Avoid sagging your hips.';
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
    }

    switch (state.repState) {
        case 'START': // Arms extended
        case 'UP':
            if (elbowAngle < 90) { 
                state.repState = 'DOWN'; // Lowered body
            }
            break;
        case 'DOWN':
            if (elbowAngle > 160) {
                state.repState = 'UP';
                state.repCount++;
                feedback = `Rep ${state.repCount}!`;
                if (shouldGiveFeedback(exerciseSlug)) speak = true;
            }
            break;
    }

    return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}


function analyzeGenericRep(exerciseSlug: string, landmarks: Landmark[], angles: PoseAnalysis['angles']): PoseAnalysis {
  const state = getExerciseState(exerciseSlug);

  const elbowAngle = (angles.leftElbow + angles.rightElbow) / 2;

  let formStatus: FormStatus = 'GOOD';
  let feedback = 'Keep it up!';
  let speak = false;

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
      if (elbowAngle < 70) {
        state.repState = 'UP';
      }
      break;
    case 'UP':
      if (elbowAngle > 160) {
        state.repState = 'DOWN';
        state.repCount++;
        feedback = `Rep ${state.repCount} complete!`;
        if (shouldGiveFeedback(exerciseSlug)) speak = true;
      }
      break;
  }

  return { formStatus, feedback, newRepCount: state.repCount, speak, angles };
}
