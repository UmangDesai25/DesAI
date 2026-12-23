/**
 * @fileOverview Type definitions for the AI Brainstorm Chain flow.
 */
import { z } from 'genkit';

export const BrainstormChainInputSchema = z.object({
  topic: z.string().describe('The initial topic to brainstorm about.'),
});
export type BrainstormChainInput = z.infer<typeof BrainstormChainInputSchema>;

export const BrainstormChainOutputSchema = z.object({
  initialIdeas: z.array(z.string()).describe('The initial list of ideas from the brainstormer.'),
  analysis: z.string().describe('The detailed analysis of the chosen idea.'),
  critique: z.string().describe('The critical feedback and suggestions for improvement.'),
});
export type BrainstormChainOutput = z.infer<typeof BrainstormChainOutputSchema>;
