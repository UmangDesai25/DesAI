
import { ai, flashModel } from '@/ai/genkit';
import { z } from 'genkit';
import { CpuOrchestratorModeSchema } from './cpu-orchestrator.types';

export const NeuralDispatcherOutputSchema = z.object({
  mode: CpuOrchestratorModeSchema,
  specialist: z.string().describe('The primary specialist or tool identified.'),
  reason: z.string().describe('Reasoning for the selected route.'),
  requiresAction: z.boolean().describe('True if the request requires an external tool call.'),
});

export type NeuralDispatcherOutput = z.infer<typeof NeuralDispatcherOutputSchema>;

/**
 * Neural Dispatcher: The entry point for all DesAI reasoning.
 * High-fidelity classification of user intent.
 */
export async function runNeuralDispatcher(prompt: string): Promise<NeuralDispatcherOutput> {
  const response = await ai.generate({
    model: flashModel,
    prompt: `You are the DesAI Neural Dispatcher. Your mission is to analyze the user's intent and route it to the exact right processing layer.

CATEGORIES:
1. ARCHITECT: If the user wants to build, create, design, or DEPLOY a website, landing page, or app. (Keywords: make, build, create website, deploy).
2. ACTION: If the user wants to PERFORM an external task:
   - Send an email.
   - Add a calendar event / reminder.
   - Post to Instagram / social media.
3. TRUST: If the user asks a complex question requiring high accuracy, broad debate, or nuanced perspectives. (Keywords: debate, compare, deep analysis).
4. EXPERT: If the user specifies a specific chain of models or needs technical refinement.
5. FAST: General conversation, simple questions, or when speed is prioritized.

USER PROMPT: "${prompt}"

TASK: Identify the Mode and the Specialist. If an ACTION is required, set requiresAction to true.`,
    output: {
      schema: NeuralDispatcherOutputSchema
    }
  });

  const output = response.output;
  if (!output) {
    return {
      mode: 'FAST',
      specialist: 'Gemini',
      reason: 'Fallback to fast mode due to dispatcher ambiguity.',
      requiresAction: false
    };
  }

  return output;
}
