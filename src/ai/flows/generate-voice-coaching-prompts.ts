'use server';
/**
 * @fileOverview Generates personalized voice coaching prompts for users during workouts.
 *
 * - generateVoiceCoachingPrompts - A function that generates voice coaching prompts.
 * - VoiceCoachingPromptsInput - The input type for the generateVoiceCoachingPrompts function.
 * - VoiceCoachingPromptsOutput - The return type for the generateVoiceCoachingPrompts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceCoachingPromptsInputSchema = z.object({
  exerciseName: z.string().describe('The name of the exercise being performed.'),
  formStatus: z.string().describe('The current form status of the user (GOOD or WRONG).'),
  repCount: z.number().describe('The current repetition count.'),
});
export type VoiceCoachingPromptsInput = z.infer<typeof VoiceCoachingPromptsInputSchema>;

const VoiceCoachingPromptsOutputSchema = z.object({
  prompt: z.string().describe('A personalized voice coaching prompt for the user.'),
});
export type VoiceCoachingPromptsOutput = z.infer<typeof VoiceCoachingPromptsOutputSchema>;

export async function generateVoiceCoachingPrompts(input: VoiceCoachingPromptsInput): Promise<VoiceCoachingPromptsOutput> {
  return generateVoiceCoachingPromptsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceCoachingPrompt',
  input: {schema: VoiceCoachingPromptsInputSchema},
  output: {schema: VoiceCoachingPromptsOutputSchema},
  prompt: `You are a supportive and knowledgeable personal trainer. Generate a short voice coaching prompt based on the following information:

Exercise: {{{exerciseName}}}
Form Status: {{{formStatus}}}
Rep Count: {{{repCount}}}

Example prompts:
- Keep your back straight.
- Lower the weight slowly.
- Good rep!
- Elbow flaring detected.
- You're doing great, keep going!
- Push through, you've got this!
- One more rep!

Prompt: `,
});

const generateVoiceCoachingPromptsFlow = ai.defineFlow(
  {
    name: 'generateVoiceCoachingPromptsFlow',
    inputSchema: VoiceCoachingPromptsInputSchema,
    outputSchema: VoiceCoachingPromptsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
