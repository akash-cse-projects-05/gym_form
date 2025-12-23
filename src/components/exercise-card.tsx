import Link from 'next/link';
import Image from 'next/image';
import type { Exercise } from '@/lib/exercises';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

type ExerciseCardProps = {
  exercise: Exercise;
};

export default function ExerciseCard({ exercise }: ExerciseCardProps) {
  const placeholder = PlaceHolderImages.find(p => p.id === exercise.imageId);
  const imageUrl = placeholder?.imageUrl ?? 'https://placehold.co/600x400';
  const imageHint = placeholder?.imageHint ?? 'exercise';

  return (
    <Link href={`/workout/${exercise.slug}`} className="group block">
      <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 hover:border-primary/50">
        <CardContent className="p-0">
          <div className="relative aspect-[3/2] w-full">
            <Image
              src={imageUrl}
              alt={exercise.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              data-ai-hint={imageHint}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
          <div className="p-4 flex items-center justify-between">
            <h3 className="font-semibold text-lg">{exercise.name}</h3>
            <ArrowRight className="w-5 h-5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
