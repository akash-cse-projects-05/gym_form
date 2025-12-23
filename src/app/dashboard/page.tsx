import { exercises } from '@/lib/exercises';
import ExerciseCard from '@/components/exercise-card';

export default function DashboardPage() {
  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-headline font-bold tracking-tight">
          Choose Your Exercise
        </h1>
        <p className="mt-2 text-muted-foreground">
          Select a workout to begin your AI-powered training session.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {exercises.map(exercise => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </div>
    </div>
  );
}
