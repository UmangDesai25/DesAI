'use server';
/**
 * @fileOverview A Genkit flow for validating if a user's answer correctly addresses a given question.
 * Uses Flash model for high-speed validation.
 */

import { ai, flashModel } from '@/ai/genkit';
import {
  ValidateAnswerInputSchema,
  ValidateAnswerOutputSchema,
  type ValidateAnswerInput,
  type ValidateAnswerOutput,
} from './validate-answer.types';


export async function validateAnswer(input: ValidateAnswerInput): Promise<ValidateAnswerOutput> {
  return validateAnswerFlow(input);
}


const promptTemplate = ai.definePrompt({
  name: 'validateAnswerPrompt',
  model: flashModel, // Validation routed to cheaper model
  input: { schema: ValidateAnswerInputSchema },
  output: { schema: ValidateAnswerOutputSchema },
  prompt: `You are an expert judge for a community Q&A forum. Your task is to determine if a user's answer is a correct and helpful response to a given question.

Analyze the question and the provided answer.

**Question:** "{{question}}"
**Answer:** "{{answer}}"

Determine if the answer is factually correct, relevant, and directly addresses the user's question. A simple "yes" or "no" is not sufficient. The answer should provide some level of detail or explanation.

Set 'isValid' to true if the answer is satisfactory, and false otherwise. Provide a short reason for your decision.`,
});

const validateAnswerFlow = ai.defineFlow(
  {
    name: 'validateAnswerFlow',
    inputSchema: ValidateAnswerInputSchema,
    outputSchema: ValidateAnswerOutputSchema,
  },
  async (input) => {
    const { output } = await promptTemplate(input);
    return output!;
  }
);
