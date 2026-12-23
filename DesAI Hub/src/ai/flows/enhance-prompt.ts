'use server';

/**
 * @fileOverview A Genkit flow for enhancing user prompts for specific AI platforms.
 *
 * This file defines the server-side logic for taking a user's prompt and a target AI platform,
 * and using an AI to rewrite the prompt to be more detailed and effective.
 *
 * @function enhancePrompt - The main exported function that executes the enhancement flow.
 */

import { ai, flashModel } from '@/ai/genkit';
import {
  EnhancePromptInputSchema,
  EnhancePromptOutputSchema,
  type EnhancePromptInput,
  type EnhancePromptOutput
} from './enhance-prompt.types';

export async function enhancePrompt(
  input: EnhancePromptInput
): Promise<EnhancePromptOutput> {
  return enhancePromptFlow(input);
}

const promptTemplate = ai.definePrompt({
  name: 'enhancePromptTemplate',
  model: flashModel,
  input: { schema: EnhancePromptInputSchema },
  output: { schema: EnhancePromptOutputSchema },
  prompt: `You are an expert prompt engineer. Your task is to rewrite a user's prompt to make it more effective for a specific AI platform.

Take the user's simple prompt and expand it into a well-structured, detailed prompt that will produce a better result on the target platform. Consider the strengths and features of the given platform.

**Target Platform:** {{{platform}}}
**User's Prompt:** {{{prompt}}}

Rewrite the prompt. The new prompt should be clear, detailed, and ready to be used. Return only the new prompt text inside the 'enhancedPrompt' field.`,
});

const enhancePromptFlow = ai.defineFlow(
  {
    name: 'enhancePromptFlow',
    inputSchema: EnhancePromptInputSchema,
    outputSchema: EnhancePromptOutputSchema,
  },
  async (input) => {
    const { output } = await promptTemplate(input);
    return output!;
  }
);
