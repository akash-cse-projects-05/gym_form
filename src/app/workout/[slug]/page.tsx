import { getExerciseBySlug } from '@/lib/exercises';
import WorkoutClient from './workout-client';
import { notFound } from 'next/navigation';

type WorkoutPageProps = {
  params: {
    slug: string;
  };
};

export default function WorkoutPage({ params }: WorkoutPageProps) {
  const exercise = getExerciseBySlug(params.slug);

  if (!exercise) {
    notFound();
  }

  return <WorkoutClient exercise={exercise} />;
}
