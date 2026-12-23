'use server';

/**
 * @fileOverview AI platform suggestion flow.
 * Uses the Flash model for efficient classification.
 */

import {ai, flashModel} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAiPlatformInputSchema = z.object({
  prompt: z
    .string()
    .describe('The prompt provided by the user.'),
});
export type SuggestAiPlatformInput = z.infer<typeof SuggestAiPlatformInputSchema>;

const SuggestAiPlatformOutputSchema = z.object({
  platformSuggestion: z
    .string()
    .describe('The suggested AI platform for the given prompt.'),
  reason: z.string().describe('The reasoning behind the platform suggestion.'),
});
export type SuggestAiPlatformOutput = z.infer<typeof SuggestAiPlatformOutputSchema>;

export async function suggestAiPlatform(
  input: SuggestAiPlatformInput
): Promise<SuggestAiPlatformOutput> {
  return suggestAiPlatformFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAiPlatformPrompt',
  model: flashModel, // Classification task routed to Flash
  input: {schema: SuggestAiPlatformInputSchema},
  output: {schema: SuggestAiPlatformOutputSchema},
  prompt: `You are an expert AI platform advisor. Given the user's prompt, you will suggest the most suitable AI platform (e.g., Gemini, ChatGPT, Claude, Grok, Perplexity) for the task. Also explain why you chose the platform in a short sentence.

Prompt: {{{prompt}}}

Suggestion:`,
});

const suggestAiPlatformFlow = ai.defineFlow(
  {
    name: 'suggestAiPlatformFlow',
    inputSchema: SuggestAiPlatformInputSchema,
    outputSchema: SuggestAiPlatformOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
