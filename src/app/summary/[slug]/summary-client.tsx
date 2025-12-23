'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, Share2, Home } from 'lucide-react';
import {
  providePersonalizedWorkoutFeedback,
  type ProvidePersonalizedWorkoutFeedbackInput,
} from '@/ai/flows/provide-personalized-workout-feedback';

type SummaryClientProps = {
  workoutData: ProvidePersonalizedWorkoutFeedbackInput;
};

export default function SummaryClient({ workoutData }: SummaryClientProps) {
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function getFeedback() {
      try {
        setLoading(true);
        const result = await providePersonalizedWorkoutFeedback(workoutData);
        setFeedback(result.feedback);
      } catch (err) {
        console.error(err);
        setError('Could not generate AI feedback. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    getFeedback();
  }, [workoutData]);

  return (
    <>
      <Card className="mt-10">
        <CardHeader className="flex flex-row items-center gap-4">
          <Bot className="w-8 h-8 text-primary" />
          <CardTitle>AI Coach Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          )}
          {error && <p className="text-destructive">{error}</p>}
          {!loading && !error && (
            <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{feedback}</p>
          )}
        </CardContent>
      </Card>

      <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
        <Button size="lg" asChild>
          <Link href="/dashboard"><Home className="mr-2"/> Back to Dashboard</Link>
        </Button>
        <Button size="lg" variant="outline">
          <Share2 className="mr-2"/> Share Workout
        </Button>
      </div>
    </>
  );
}
