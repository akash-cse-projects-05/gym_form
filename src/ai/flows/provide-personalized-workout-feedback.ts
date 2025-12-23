'use server';

/**
 * @fileOverview Generates personalized workout feedback using the OpenAI API.
 *
 * - providePersonalizedWorkoutFeedback - A function that generates workout feedback.
 * - ProvidePersonalizedWorkoutFeedbackInput - The input type for the providePersonalizedWorkoutFeedback function.
 * - ProvidePersonalizedWorkoutFeedbackOutput - The return type for the providePersonalizedWorkoutFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvidePersonalizedWorkoutFeedbackInputSchema = z.object({
  exerciseName: z.string().describe('The name of the exercise performed.'),
  repCount: z.number().describe('The number of repetitions completed.'),
  formStatus: z.string().describe('The overall form status during the exercise (GOOD or WRONG).'),
  specificFeedback: z.array(z.string()).describe('Specific feedback messages about the user\'s form during the exercise.'),
});
export type ProvidePersonalizedWorkoutFeedbackInput = z.infer<typeof ProvidePersonalizedWorkoutFeedbackInputSchema>;

const ProvidePersonalizedWorkoutFeedbackOutputSchema = z.object({
  feedback: z.string().describe('The AI-generated personalized workout feedback.'),
});
export type ProvidePersonalizedWorkoutFeedbackOutput = z.infer<typeof ProvidePersonalizedWorkoutFeedbackOutputSchema>;

export async function providePersonalizedWorkoutFeedback(
  input: ProvidePersonalizedWorkoutFeedbackInput
): Promise<ProvidePersonalizedWorkoutFeedbackOutput> {
  return providePersonalizedWorkoutFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'providePersonalizedWorkoutFeedbackPrompt',
  input: {schema: ProvidePersonalizedWorkoutFeedbackInputSchema},
  output: {schema: ProvidePersonalizedWorkoutFeedbackOutputSchema},
  prompt: `You are a personal fitness coach providing feedback to a user after they completed an exercise.

  Exercise Name: {{{exerciseName}}}
  Rep Count: {{{repCount}}}
  Form Status: {{{formStatus}}}
  Specific Feedback: {{#each specificFeedback}}{{{this}}}\n{{/each}}

  Based on this information, provide personalized feedback to the user. Be encouraging and focus on areas for improvement.
  The tone should be supportive and motivational.
`,
});

const providePersonalizedWorkoutFeedbackFlow = ai.defineFlow(
  {
    name: 'providePersonalizedWorkoutFeedbackFlow',
    inputSchema: ProvidePersonalizedWorkoutFeedbackInputSchema,
    outputSchema: ProvidePersonalizedWorkoutFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
