/**
 * @fileOverview Type definitions for the prompt enhancement flow.
 *
 * - EnhancePromptInput - The input type for the enhancePrompt function.
 * - EnhancePromptOutput - The return type for the enhancePrompt function.
 */

import { z } from 'genkit';

export const EnhancePromptInputSchema = z.object({
  prompt: z.string().describe('The original prompt provided by the user.'),
  platform: z.string().describe('The target AI platform for which to enhance the prompt (e.g., Gemini, ChatGPT).'),
});
export type EnhancePromptInput = z.infer<typeof EnhancePromptInputSchema>;

export const EnhancePromptOutputSchema = z.object({
  enhancedPrompt: z.string().describe('The rewritten, more detailed prompt.'),
});
export type EnhancePromptOutput = z.infer<typeof EnhancePromptOutputSchema>;
