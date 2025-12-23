
export type Exercise = {
  id: string;
  name: string;
  slug: string;
  imageId: string;
};

export const exercises: Exercise[] = [
  { id: '1', name: 'Barbell Biceps Curl', slug: 'barbell-biceps-curl', imageId: 'barbell-biceps-curl' },
  { id: '2', name: 'Hammer Curl', slug: 'hammer-curl', imageId: 'hammer-curl' },
  { id: '3', name: 'Bench Press', slug: 'bench-press', imageId: 'bench-press' },
  { id: '4', name: 'Incline Bench Press', slug: 'incline-bench-press', imageId: 'incline-bench-press' },
  { id: '5', name: 'Decline Bench Press', slug: 'decline-bench-press', imageId: 'decline-bench-press' },
  { id: '6', name: 'Chest Fly Machine', slug: 'chest-fly-machine', imageId: 'chest-fly-machine' },
  { id: '7', name: 'Shoulder Press', slug: 'shoulder-press', imageId: 'shoulder-press' },
  { id: '8', name: 'Lateral Raise', slug: 'lateral-raise', imageId: 'lateral-raise' },
  { id: '9', name: 'Tricep Pushdown', slug: 'tricep-pushdown', imageId: 'tricep-pushdown' },
  { id: '10', name: 'Tricep Dips', slug: 'tricep-dips', imageId: 'tricep-dips' },
  { id: '11', name: 'Push-up', slug: 'push-up', imageId: 'push-up' },
  { id: '12', name: 'Pull-up', slug: 'pull-up', imageId: 'pull-up' },
  { id: '13', name: 'Lat Pulldown', slug: 'lat-pulldown', imageId: 'lat-pulldown' },
  { id: '14', name: 'T-Bar Row', slug: 't-bar-row', imageId: 't-bar-row' },
  { id: '15', name: 'Squat', slug: 'squat', imageId: 'squat' },
  { id: '16', name: 'Deadlift', slug: 'deadlift', imageId: 'deadlift' },
  { id: '17', name: 'Romanian Deadlift', slug: 'romanian-deadlift', imageId: 'romanian-deadlift' },
  { id: '18', name: 'Hip Thrust', slug: 'hip-thrust', imageId: 'hip-thrust' },
  { id: '19', name: 'Leg Extension', slug: 'leg-extension', imageId: 'leg-extension' },
  { id: '20', name: 'Leg Raises', slug: 'leg-raises', imageId: 'leg-raises' },
  { id: '21', name: 'Plank', slug: 'plank', imageId: 'plank' },
  { id: '22', name: 'Russian Twist', slug: 'russian-twist', imageId: 'russian-twist' },
  { id: '23', name: 'Push-up', slug: 'push-up', imageId: 'push-up' }
];

export function getExerciseBySlug(slug: string): Exercise | undefined {
  return exercises.find(exercise => exercise.slug === slug);
}
