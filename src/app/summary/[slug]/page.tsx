import { getExerciseBySlug } from '@/lib/exercises';
import { notFound } from 'next/navigation';
import SummaryClient from './summary-client';

type SummaryPageProps = {
  params: { slug: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function SummaryPage({ params, searchParams }: SummaryPageProps) {
  const exercise = getExerciseBySlug(params.slug);
  const repCount = typeof searchParams.reps === 'string' ? parseInt(searchParams.reps, 10) : 0;

  if (!exercise) {
    notFound();
  }

  // The workoutData is now primarily constructed on the client-side
  // to include the landmark data from sessionStorage.
  // We still pass server-known data as props.

  return (
    <div className="container py-10">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-headline font-bold text-center">Workout Summary</h1>
        <p className="text-muted-foreground text-center mt-2 text-lg">
          You completed a session of <span className="text-primary font-semibold">{exercise.name}</span>.
        </p>

        <div className="grid grid-cols-2 gap-6 mt-10 text-center">
            <div className="bg-card p-6 rounded-lg">
                <p className="text-sm text-muted-foreground">TOTAL REPS</p>
                <p className="text-5xl font-extrabold mt-2">{repCount}</p>
            </div>
            <div className="bg-card p-6 rounded-lg">
                <p className="text-sm text-muted-foreground">FORM SCORE</p>
                <p className="text-5xl font-extrabold mt-2 text-green-400">92%</p>
            </div>
        </div>

        <SummaryClient exerciseName={exercise.name} repCount={repCount} />
      </div>
    </div>
  );
}
