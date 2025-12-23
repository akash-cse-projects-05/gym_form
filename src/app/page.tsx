import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Logo from '@/components/icons/logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, Bot, Camera, Medal } from 'lucide-react';
import Header from '@/components/header';
import { workoutPlans } from '@/lib/workout-plans';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Dumbbell } from 'lucide-react';

const features = [
  {
    icon: <Camera className="w-8 h-8 text-primary" />,
    title: 'Real-Time Tracking',
    description: 'Use your camera to get instant feedback on your form and technique for over 21 exercises.',
  },
  {
    icon: <Bot className="w-8 h-8 text-primary" />,
    title: 'AI-Powered Coaching',
    description: 'Receive personalized voice coaching and motivational messages to push your limits.',
  },
  {
    icon: <Medal className="w-8 h-8 text-primary" />,
    title: 'Achieve Your Goals',
    description: 'Track your progress, count your reps, and get detailed post-workout summaries.',
  },
];

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-1');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt="Fitness workout"
              fill
              className="object-cover z-0"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-background/70 backdrop-blur-sm"></div>
          <div className="container px-4 md:px-6 relative z-10 text-center">
            <div className="max-w-3xl mx-auto">
              <div className="flex justify-center mb-6">
                <Logo className="w-24 h-24 text-primary" />
              </div>
              <h1 className="text-4xl font-headline font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl text-foreground">
                Welcome to <span className="text-primary">VisionFit AI</span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Your personal AI trainer. Achieve perfect form, count every rep, and get real-time feedback using just your camera.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="font-semibold">
                  <Link href="/dashboard">
                    Start Your Workout
                    <ArrowRight className="ml-2" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="font-semibold">
                  <Link href="#features">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-20 md:py-32 bg-card">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-headline font-bold tracking-tight sm:text-4xl">
                Unleash Your Potential
              </h2>
              <p className="mt-4 text-muted-foreground md:text-lg">
                VisionFit AI combines cutting-edge technology with fitness science to deliver a world-class training experience.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <div key={index} className="flex flex-col items-center text-center p-6 rounded-lg border">
                  <div className="mb-4 bg-primary/10 p-4 rounded-full">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="workout-plans" className="w-full py-20 md:py-32">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-headline font-bold tracking-tight sm:text-4xl">
              Featured Workout Plans
            </h2>
            <p className="mt-4 text-muted-foreground md:text-lg">
              Expertly designed plans to help you reach your fitness goals.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {workoutPlans.slice(0, 3).map((plan) => {
              const placeholder = PlaceHolderImages.find(p => p.id === plan.imageId);
              const imageUrl = placeholder?.imageUrl ?? 'https://placehold.co/600x400';
              const imageHint = placeholder?.imageHint ?? 'workout';

              return (
                <Card key={plan.id} className="flex flex-col group overflow-hidden">
                   <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Dumbbell className="w-6 h-6 text-primary" />
                      {plan.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col p-0">
                    <div className="relative aspect-[3/2] w-full mb-4">
                      <Image
                        src={imageUrl}
                        alt={plan.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        data-ai-hint={imageHint}
                      />
                    </div>
                    <div className="p-6 pt-2 flex-1 flex flex-col">
                        <ul className="space-y-2 flex-1 mb-6">
                        {plan.exercises.slice(0,3).map((exercise) => (
                            <li key={exercise.id} className="flex items-center gap-3">
                            <ArrowRight className="w-4 h-4 text-primary" />
                            <span className="text-muted-foreground">{exercise.name}</span>
                            </li>
                        ))}
                        {plan.exercises.length > 3 && (
                             <li className="flex items-center gap-3">
                                <span className="text-muted-foreground ml-7">and more...</span>
                             </li>
                        )}
                        </ul>
                        <Button asChild className="w-full mt-auto">
                            <Link href={`/dashboard/plan`}>View Full Plan</Link>
                        </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="text-center mt-12">
              <Button asChild variant="outline">
                  <Link href="/dashboard/plan">See All Workout Plans</Link>
              </Button>
          </div>
        </div>
      </section>
      </main>

      <footer className="py-6 bg-card border-t">
        <div className="container px-4 md:px-6 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} VisionFit AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
