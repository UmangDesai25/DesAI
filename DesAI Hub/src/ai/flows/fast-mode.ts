
'use server';
/**
 * @fileOverview Fast Mode Neural reasoning layer with Autonomous Decision Routing.
 * Includes Smart Subscription Routing and Credit Line fallback.
 */

import { ai, flashModel, proModel } from '@/ai/genkit';
import { z } from 'genkit';
import { initSDK } from '@/lib/sdk/init';

const FastModeInputSchema = z.object({
  prompt: z.string().describe('The user\'s prompt.'),
  userId: z.string().describe('The ID of the authenticated user.'),
});
export type FastModeInput = z.infer<typeof FastModeInputSchema>;

const FastModeOutputSchema = z.object({
  text: z.string().describe('The final AI response text.'),
  confidenceScore: z.number().describe('The model\'s confidence in the response (0-1).'),
  routedTo: z.string().describe('The specialist AI that handled the final execution.'),
  routingReason: z.string().describe('Why this specific AI was chosen by the Orchestrator.'),
  orchestratorAnalysis: z.string().describe('The decision agent\'s detailed analysis of the prompt intent.'),
  creditsDeducted: z.number().describe('Number of credits subtracted for this reasoning cycle.'),
});
export type FastModeOutput = z.infer<typeof FastModeOutputSchema>;

const MODEL_MAP: Record<string, string> = {
    'CLAUDE': 'claude',
    'CHATGPT': 'chatgpt',
    'GEMINI': 'gemini',
    'GROK': 'grok',
    'PERPLEXITY': 'perplexity',
    'DEEPSEEK': 'deepseek'
};

export async function executeFastMode(input: FastModeInput): Promise<FastModeOutput> {
  const { desai } = initSDK();
  
  const { data: userData, error: userError } = await desai
    .from('User')
    .select('*')
    .eq('id', input.userId)
    .single();

  if (userError || !userData) throw new Error('User profile not found.');

  const routingResponse = await ai.generate({
    model: flashModel,
    prompt: `SYSTEM: You are the DesAI Decision Agent. 
    Your task is to analyze the User's prompt intent and select the single best specialist from our community.
    
    SPECIALIST COGNITIVE PROFILES:
    - CLAUDE: Best for story writing, creative prose, and deep empathy.
    - CHATGPT: Best for system architecture, code-refactoring, and structured planning.
    - GEMINI: Best for speed, general knowledge extraction, and multimodal reasoning.
    - GROK: Best for witty, unconventional insights and status-quo logic.
    - PERPLEXITY: Best for real-time web-search integration and factual research.
    - DEEPSEEK: Best for technical performance and algorithmic efficiency.
 
    USER PROMPT: "${input.prompt}"

    TASK:
    1. Perform a deep intent analysis.
    2. Choose the best specialist.
    3. Provide a clear reason for your choice.`,
    output: {
      schema: z.object({
        specialist: z.enum(['CLAUDE', 'CHATGPT', 'GEMINI', 'GROK', 'PERPLEXITY', 'DEEPSEEK']),
        reason: z.string(),
        analysis: z.string()
      })
    }
  });

  const routingData = routingResponse.output;
  if (!routingData) throw new Error('Neural Routing failed.');

  const platformId = MODEL_MAP[routingData.specialist];
  const isOwned = userData.ownedModelIds?.includes(platformId);
  const cost = isOwned ? 0 : 5;

  // Credit Check with Credit Line fallback
  const currentCredits = userData.credits || 0;
  const hasCreditLine = userData.hasCreditLine || false;

  if (cost > 0 && currentCredits < cost && !hasCreditLine) {
    throw new Error('Insufficient credits. Setup Billing to unlock your 1-month Credit Line.');
  }

  // Use the one available model (Gemini/proModel) for all specialists as requested.
  const modelToUse = proModel;
  let systemPersona = `You are the ${routingData.specialist} Specialist. Provide high-quality response for the prompt.`;

  const executionResponse = await ai.generate({
    model: modelToUse,
    prompt: `SYSTEM: ${systemPersona} You are in FAST MODE.
    
    USER PROMPT: ${input.prompt}
    
    TASK: Provide a direct, high-fidelity response and assess your confidence score.`,
    output: {
      schema: z.object({
        text: z.string(),
        confidenceScore: z.number().min(0).max(1)
      }),
    }
  });

  const finalResult = executionResponse.output;
  if (!finalResult) throw new Error('Specialist execution failed.');

  if (cost > 0) {
    // In Supabase, if we don't have an increment RPC, we use the value we fetched.
    // Note: In highly concurrent systems, an RPC would be preferred.
    const { error: updateError } = await desai
      .from('User')
      .update({
        credits: currentCredits - cost
      })
      .eq('id', input.userId);
    
    if (updateError) {
      console.error("Credit deduction failed:", updateError);
    }
  }

  return {
    text: finalResult.text,
    confidenceScore: finalResult.confidenceScore,
    routedTo: routingData.specialist,
    routingReason: routingData.reason,
    orchestratorAnalysis: routingData.analysis,
    creditsDeducted: cost
  };
}
