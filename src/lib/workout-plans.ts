
import { exercises, type Exercise } from '@/lib/exercises';

export type WorkoutPlan = {
  id: string;
  name: string;
  muscleGroup: string;
  exercises: Exercise[];
  imageId: string;
};

const getExercisesBySlug = (slugs: string[]): Exercise[] => {
  return slugs.map(slug => exercises.find(ex => ex.slug === slug)).filter(ex => ex !== undefined) as Exercise[];
};

export const workoutPlans: WorkoutPlan[] = [
  {
    id: 'plan-1',
    name: 'Chest Day',
    muscleGroup: 'Chest',
    exercises: getExercisesBySlug(['bench-press', 'incline-bench-press', 'decline-bench-press', 'push-up', 'chest-fly-machine']),
    imageId: 'plan-chest',
  },
  {
    id: 'plan-2',
    name: 'Back Day',
    muscleGroup: 'Back',
    exercises: getExercisesBySlug(['pull-up', 'lat-pulldown', 't-bar-row', 'deadlift']),
    imageId: 'plan-back',
  },
  {
    id: 'plan-3',
    name: 'Shoulder Day',
    muscleGroup: 'Shoulders',
    exercises: getExercisesBySlug(['shoulder-press', 'lateral-raise']),
    imageId: 'plan-shoulders',
  },
  {
    id: 'plan-4',
    name: 'Arm Day',
    muscleGroup: 'Arms',
    exercises: getExercisesBySlug(['barbell-biceps-curl', 'hammer-curl', 'tricep-pushdown', 'tricep-dips']),
    imageId: 'plan-arms',
  },
  {
    id: 'plan-5',
    name: 'Leg Day',
    muscleGroup: 'Legs',
    exercises: getExercisesBySlug(['squat', 'romanian-deadlift', 'hip-thrust', 'leg-extension']),
    imageId: 'plan-legs',
  },
  {
    id: 'plan-6',
    name: 'Abs Day',
    muscleGroup: 'Abs',
    exercises: getExercisesBySlug(['leg-raises', 'plank', 'russian-twist']),
    imageId: 'plan-abs',
  },
];
