
import Image from 'next/image';
import Link from 'next/link';
import { workoutPlans } from '@/lib/workout-plans';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Dumbbell } from 'lucide-react';

export default function WorkoutPlansPage() {
  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-headline font-bold tracking-tight">
          Workout Plans
        </h1>
        <p className="mt-2 text-muted-foreground">
          Choose a plan to see the exercises for each muscle group.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {workoutPlans.map((plan) => {
          const placeholder = PlaceHolderImages.find(p => p.id === plan.imageId);
          const imageUrl = placeholder?.imageUrl ?? 'https://placehold.co/600x400';
          const imageHint = placeholder?.imageHint ?? 'workout';

          return (
            <Card key={plan.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Dumbbell className="w-6 h-6 text-primary" />
                  {plan.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <div className="relative aspect-[3/2] w-full mb-4 rounded-md overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt={plan.name}
                    fill
                    className="object-cover"
                    data-ai-hint={imageHint}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <ul className="space-y-2 flex-1">
                  {plan.exercises.map((exercise) => (
                    <li key={exercise.id} className="flex items-center gap-3">
                       <ArrowRight className="w-4 h-4 text-primary" />
                       <span className="text-muted-foreground">{exercise.name}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-6 w-full">
                  <Link href={`/dashboard`}>Start Training</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
