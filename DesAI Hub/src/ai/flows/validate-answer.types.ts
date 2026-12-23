/**
 * @fileOverview Type definitions for the answer validation flow.
 */
import { z } from 'genkit';

export const ValidateAnswerInputSchema = z.object({
  question: z.string().describe('The original question that was asked.'),
  answer: z.string().describe("The user's provided answer to the question."),
});
export type ValidateAnswerInput = z.infer<typeof ValidateAnswerInputSchema>;

export const ValidateAnswerOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the answer is a correct and relevant response to the question.'),
  reason: z.string().describe('A brief explanation of why the answer is considered valid or invalid.'),
});
export type ValidateAnswerOutput = z.infer<typeof ValidateAnswerOutputSchema>;
