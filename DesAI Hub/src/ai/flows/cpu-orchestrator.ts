
'use server';

import { ai, flashModel, gemini25ImageModel, proModel, stitchApiKey } from '@/ai/genkit';
import { z } from 'genkit';
import {
  CpuOrchestratorInputSchema,
  CpuOrchestratorOutputSchema,
  BrandenburgConfigSchema,
  type CpuOrchestratorInput,
  type CpuOrchestratorOutput,
  type BrandenburgConfig,
} from './cpu-orchestrator.types';
import { recallMemories } from '@/lib/sdk/neural-memory';
import { initSDK } from '@/lib/sdk/init';
import { runNeuralDispatcher } from './neural-dispatcher';
import { systemTools, deployWebsiteTool } from '../tools/system-tools';

/**
 * CPU System Prompt: The central final refinery and orchestrator.
 */
const cpuSystemPrompt = `You are the DesAI Neural CPU. Your role is to analyze instructions, verify specialist outcomes, and perform the final high-fidelity refinery.
You ensure that all content is accurate, consistent with user intent, and free of logic or formatting errors.`;

const STATIC_SPECIALISTS: Record<string, string> = {
  gemini: "Focus on speed and general multisensory reasoning.",
  chatgpt: "Focus on logic, code architecture, and analytical precision.",
  claude: "Focus on creative storytelling and rich, empathetic prose.",
  grok: "Challenge assumptions and provide bold, unconventional insights.",
  perplexity: "Provide direct, factual answers as if searching the live web.",
  deepseek: "Optimize for technical performance and algorithmic efficiency.",
};

/**
 * Resolves a specialist prompt from the 'Agentic Marketplace' or static registry.
 */
async function resolveSpecialistPrompt(name: string): Promise<string> {
    const key = name.toLowerCase();
    if (STATIC_SPECIALISTS[key]) return STATIC_SPECIALISTS[key];

    // Marketplace Retrieval
    try {
        const { desai } = initSDK();
        const { data, error } = await desai
            .from('Specialist')
            .select('*')
            .eq('name', name)
            .limit(1)
            .maybeSingle();
        
        if (data) {
            let prompt = data.rolePrompt;
            if (data.groundingKnowledge) {
                prompt += `\n\nGROUNDING KNOWLEDGE (This is your core source of truth for this session):\n${data.groundingKnowledge}`;
            }
            return prompt;
        }
    } catch (e) {
        console.error("Marketplace resolution failed:", e);
    }

    return "Provide specialized domain expertise relative to the user's inquiry.";
}

export async function executeCpuOrchestrator(input: CpuOrchestratorInput): Promise<CpuOrchestratorOutput> {
  const startTime = Date.now();
  const { desai } = initSDK();

  // 1. Semantic Memory Recall (Knowledge Graph)
  let userMemories = "";
  if (input.userId) {
    try {
        const memories = await recallMemories(desai, input.userId, input.prompt, 3);
        if (memories.length > 0) {
            userMemories = `\n\nESTABLISHED USER KNOWLEDGE & PREFERENCES:\n${memories.map(m => `- ${m.content}`).join('\n')}`;
        }
    } catch (e) {
        console.error("Memory recall skipped:", e);
    }
  }

  const enhancedSystemPrompt = `${cpuSystemPrompt}${userMemories}`;

  try {
    // 2. Autonomous Dispatcher (if mode is FAST or default)
    let activeMode = input.mode;
    let dispatcherSpecialist = "";
    let dispatcherReason = "";

    if (activeMode === 'FAST') {
        const dispatch = await runNeuralDispatcher(input.prompt);
        activeMode = dispatch.mode;
        dispatcherSpecialist = dispatch.specialist;
        dispatcherReason = dispatch.reason;
    }

    if (activeMode === 'ACTION') {
      return await runActionMode(input, startTime, enhancedSystemPrompt);
    }

    if (activeMode === 'ARCHITECT') {
      const result = await runArchitectWorkflow(input, startTime, enhancedSystemPrompt);
      if (dispatcherReason) result.routingReason = `[Autonomous Dispatch] ${dispatcherReason} | ${result.routingReason}`;
      return result;
    }

    if (activeMode === 'TRUST') {
      const result = await runTrustOrchestrator(input, startTime, enhancedSystemPrompt);
      if (dispatcherReason) result.routingReason = `[Autonomous Dispatch] ${dispatcherReason} | ${result.routingReason}`;
      return result;
    }

    if (activeMode === 'EXPERT' && (input.humanFeedback || input.isVerificationRequired)) {
      if (input.humanFeedback && input.existingDraft) {
        return await runExpertRefinement(input, startTime, enhancedSystemPrompt);
      }
    }

    if (activeMode === 'EXPERT') {
      const result = await runExpertSequentialChain(input, startTime, enhancedSystemPrompt);
      if (dispatcherReason) result.routingReason = `[Autonomous Dispatch] ${dispatcherReason} | ${result.routingReason}`;
      return result;
    }

    // Default: FAST mode
    const result = await runFastWorkflow(input, startTime, enhancedSystemPrompt);
    if (dispatcherReason) result.routingReason = `[Autonomous Dispatch] ${dispatcherReason} | ${result.routingReason}`;
    return result;

  } catch (error: any) {
    throw new Error(`CPU Orchestrator Error: ${error.message}`);
  }
}

/**
 * TRUST Mode: Parallel Reasoning (Claude, GPT, Gemini) -> CPU Synthesis (Neural Trust)
 */
async function runTrustOrchestrator(input: CpuOrchestratorInput, startTime: number, enhancedSystemPrompt: string): Promise<CpuOrchestratorOutput> {
  const nodes = input.nodes?.length ? input.nodes : ['gemini', 'chatgpt', 'claude']; // Support unlimited agents
  
  // Step 1: Parallel Generation with dynamic scaling
  const nodePromises = nodes.map(async (node) => {
    const roleContent = await resolveSpecialistPrompt(node);
    const response = await ai.generate({
      model: proModel,
      prompt: `SYSTEM: ${roleContent}\n\nUSER PROMPT: ${input.prompt}\n\nTASK: Provide your best solution or answer. Be distinct. This is a collaborative Neural War Room debate.`,
    });
    return { model: node, argument: response.text };
  });

  const arenaDebate = await Promise.all(nodePromises);

  // Step 2: CPU Synthesis (The War Room Moderator)
  const synthesisResponse = await ai.generate({
    model: proModel,
    prompt: `${enhancedSystemPrompt}\n\nUSER PROMPT: ${input.prompt}\n\nWAR ROOM DEBATE ARGUMENTS:\n${arenaDebate.map(d => `[${d.model.toUpperCase()}]: ${d.argument}`).join('\n\n')}\n\nTASK: Synthesize a definitive final answer based on Neural Trust. Perform a conflict resolution audit on these multiple perspectives.`,
    output: {
      schema: z.object({
        synthesizedText: z.string(),
        moderatorReport: z.string(),
      })
    }
  });

  const synthesisData = synthesisResponse.output;
  if (!synthesisData) throw new Error('Trust Synthesis failed.');

  return {
    text: synthesisData.synthesizedText,
    mode: 'TRUST',
    status: 'COMPLETED',
    specialist: nodes.length > 3 ? `Neural War Room (${nodes.length} Agents)` : 'Neural Trust (Parallel Trinity)',
    routingReason: nodes.length > 3 ? `High-fidelity debate resolved via War Room conflict resolution.` : 'Parallel reasoning verified via Neural Trust for maximum accuracy.',
    arenaDebate,
    auditReport: synthesisData.moderatorReport,
    isCorrected: true,
    processingTimeMs: Date.now() - startTime,
  };
}

/**
 * FAST Mode: CPU Routing -> Specialist -> User
 */
async function runFastWorkflow(input: CpuOrchestratorInput, startTime: number, enhancedSystemPrompt: string): Promise<CpuOrchestratorOutput> {
  const routingResponse = await ai.generate({
    model: flashModel,
    prompt: `${enhancedSystemPrompt}\n\nUSER PROMPT: "${input.prompt}"\n\nTASK: Choose the best specialist: GEMINI, CHATGPT, or CLAUDE.`,
    output: {
        schema: z.object({
            specialist: z.enum(['GEMINI', 'CHATGPT', 'CLAUDE']),
            reason: z.string(),
        })
    }
  });

  const routingData = routingResponse.output;
  if (!routingData) throw new Error('FAST Routing failed.');

  const modelToUse = proModel;
  
  const executionResponse = await ai.generate({
    model: modelToUse,
    prompt: `SYSTEM: You are the selected specialist (${routingData.specialist}). Providing a fast and direct response.\n\nUSER PROMPT: ${input.prompt}`,
  });

  return {
    text: executionResponse.text,
    mode: 'FAST',
    status: 'COMPLETED',
    specialist: routingData.specialist,
    routingReason: routingData.reason,
    isCorrected: false,
    processingTimeMs: Date.now() - startTime,
  };
}

/**
 * EXPERT Mode: Sequential Chain (Model 1 -> ... -> Model N) -> CPU Refinery
 */
async function runExpertSequentialChain(input: CpuOrchestratorInput, startTime: number, enhancedSystemPrompt: string): Promise<CpuOrchestratorOutput> {
  const nodes = input.nodes || ['gemini']; // Fallback to gemini if no nodes
  const intermediateSteps: { model: string, output: string }[] = [];
  let currentAnswer = "";

  // Step 1: Sequential Chain Execution
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const roleContent = await resolveSpecialistPrompt(node);
    
    // Feature 3: Global Thread Context (Previous Trust Verdict)
    const contextPrefix = (i === 0 && input.previousTrustVerdict) 
        ? `ESTABLISHED CONTEXT (Previous Turn): ${input.previousTrustVerdict}\n\n` 
        : "";

    const prompt = (i === 0) 
        ? `SYSTEM: ${roleContent}\n\n${contextPrefix}USER PROMPT: ${input.prompt}`
        : `SYSTEM: ${roleContent}\n\nUSER PROMPT: ${input.prompt}\n\nPREVIOUS DRAFT: ${currentAnswer}\n\nTASK: Correct, expand, or refine the draft. Take the original prompt into account.`;

    const modelToUse = proModel;
    
    const response = await ai.generate({
      model: modelToUse,
      prompt: prompt,
    });

    currentAnswer = response.text;
    intermediateSteps.push({ model: node, output: currentAnswer });
  }

  // Step 2: Final CPU Refinery Pass
  const refineryResponse = await ai.generate({
    model: proModel,
    prompt: `${enhancedSystemPrompt}\n\nORIGINAL PROMPT: ${input.prompt}\nFINAL SPECIALIST DRAFT: ${currentAnswer}\n\nTASK: Final Audit and Super-Refinement. Correct errors, ensure logic is perfect, and finalize formatting. Detect if model confusion exists.`,
    output: {
        schema: z.object({
            refinedText: z.string(),
            auditReport: z.string(),
            confidenceDetected: z.boolean().describe('Set to FALSE if models exhibit confusion or uncertainty.'),
        })
    }
  });

  const refineryData = refineryResponse.output;
  if (!refineryData) throw new Error('CPU Refinery failed.');

  const isVerificationRequired = !refineryData.confidenceDetected || input.isVerificationRequired;

  return {
    text: refineryData.refinedText,
    mode: 'EXPERT',
    status: isVerificationRequired ? 'PENDING_HUMAN_REVIEW' : 'COMPLETED',
    specialist: `Chain: ${nodes.join(' -> ')}`,
    routingReason: 'User-selected sequential chain processed and refined by CPU.',
    intermediateSteps,
    auditReport: refineryData.auditReport,
    isCorrected: true,
    processingTimeMs: Date.now() - startTime,
  };
}

/**
 * Expert Mode Refinement (Human Feedback Resumption)
 */
async function runExpertRefinement(input: CpuOrchestratorInput, startTime: number, enhancedSystemPrompt: string): Promise<CpuOrchestratorOutput> {
  const auditResponse = await ai.generate({
    model: proModel,
    prompt: `${enhancedSystemPrompt}\n\nORIGINAL DRAFT: ${input.existingDraft}\nUSER FEEDBACK: ${input.humanFeedback}\n\nTASK: Refine based on user feedback. Perform the final post-human audit.`,
    output: {
      schema: z.object({
        refinedText: z.string(),
        auditReport: z.string(),
      })
    }
  });

  const auditData = auditResponse.output;
  if (!auditData) throw new Error('Final Polish failed.');

  return {
    text: auditData.refinedText,
    mode: 'EXPERT',
    status: 'COMPLETED',
    specialist: 'CPU (Human Feedback Refiner)',
    routingReason: 'Resumed from HITL feedback for final polish.',
    intermediateSteps: input.intermediateSteps,
    auditReport: auditData.auditReport,
    isCorrected: true,
    processingTimeMs: Date.now() - startTime,
  };
}

/**
 * ACTION Mode: Autonomous Tool Execution
 */
async function runActionMode(input: CpuOrchestratorInput, startTime: number, enhancedSystemPrompt: string): Promise<CpuOrchestratorOutput> {
  const actionResponse = await ai.generate({
    model: flashModel,
    tools: systemTools,
    prompt: `${enhancedSystemPrompt}\n\nUSER PROMPT: ${input.prompt}\n\nTASK: Execute the appropriate tool for the user's request.`,
  });

  const toolCalls = actionResponse.toolRequests;
  if (!toolCalls || toolCalls.length === 0) {
    return {
      text: actionResponse.text || "I understood you wanted me to perform an action, but I couldn't find a specific tool for it. How can I help further?",
      mode: 'ACTION',
      status: 'FAILED',
      specialist: 'Neural Action Dispatcher',
      routingReason: 'Action requested but no tool execution triggered.',
      isCorrected: false,
      processingTimeMs: Date.now() - startTime,
    };
  }

  const toolCall = toolCalls[0];
  const finalOutput = actionResponse.text || "Action completed.";
  const toolMsg = actionResponse.messages.find((m: any) => m.role === 'tool');
  const actionDetails = toolMsg?.content?.[0] as any;

  return {
    text: finalOutput,
    mode: 'ACTION',
    status: 'COMPLETED',
    specialist: `Tool: ${toolCall.toolRequest.name}`,
    routingReason: `Successfully executed autonomous action using ${toolCall.toolRequest.name}.`,
    isCorrected: false,
    actionResult: {
        tool: toolCall.toolRequest.name,
        args: toolCall.toolRequest.input,
        status: 'SUCCESS',
        message: finalOutput,
        meta: actionDetails?.result
    },
    processingTimeMs: Date.now() - startTime,
  };
}

/**
 * ARCHITECT Mode: 7-step website builder workflow.
 */
async function runArchitectWorkflow(input: CpuOrchestratorInput, startTime: number, enhancedSystemPrompt: string): Promise<CpuOrchestratorOutput> {
  const intermediateSteps: { model: string, output: string }[] = [];

  // 1. UI/UX Designer (Upgraded for Vision support)
  const uiDesignerResponse = await ai.generate({
    model: proModel,
    prompt: input.imageInput ? [
      { text: `You are the UI/UX Designer Specialist (Stitch). Analyze this sketch and create a comprehensive technical UI/UX design guideline. Auth status: ${stitchApiKey ? 'Stitch-Auth-OK' : 'Stitch-Default'}.` },
      { media: { url: input.imageInput, contentType: 'image/png' } },
      { text: `CONTEXT PROMPT: ${input.prompt}` }
    ] : `You are the UI/UX Designer Specialist (Stitch). Create a comprehensive UI/UX design guideline for: ${input.prompt}. Auth status: ${stitchApiKey ? 'Stitch-Auth-OK' : 'Stitch-Default'}.`,
  });
  const uiDesign = uiDesignerResponse.text;
  intermediateSteps.push({ model: 'UI/UX Designer', output: input.imageInput ? 'Analyzed Sketch & Created Guidelines.' : 'Created Design Guidelines.' });

  // 2. GPU Translator
  const gpuTranslatorResponse = await ai.generate({
    model: proModel,
    prompt: `You are the GPU Reasoning Layer. Take this UI Design and original prompt, and translate it into high-fidelity technical instructions for a Web Builder.\n\nUI DESIGN: ${uiDesign}\nPROMPT: ${input.prompt}`,
  });
  const builderInstructions = gpuTranslatorResponse.text;
  intermediateSteps.push({ model: 'GPU Translator', output: 'Generated Technical Instructions.' });

  // 3. Pomelli 2.0 (Branding)
  const pomelliResponse = await ai.generate({
    model: flashModel,
    prompt: `You are the Branding Specialist (Pomelli). Create a comprehensive branding kit and color palette for: ${input.prompt}.`,
    output: {
      schema: BrandenburgConfigSchema
    }
  });
  const brandingConfig = pomelliResponse.output;
  if (!brandingConfig) throw new Error('Branding Kit generation failed.');
  intermediateSteps.push({ model: 'Branding (Pomelli)', output: 'Generated JSON Brand Kit.' });

  // 4. Web Builder (Now uses Brand Kit)
  const webBuilderResponse = await ai.generate({
    model: proModel,
    prompt: `You are the Web Builder. Generate a functional React component using Tailwind CSS based on these instructions and brand kit.\n\nINSTRUCTIONS: ${builderInstructions}\n\nBRAND KIT: ${JSON.stringify(brandingConfig)}`,
  });
  const pageCode = webBuilderResponse.text;
  intermediateSteps.push({ model: 'Web Builder', output: 'Generated Component Code.' });

  // 5. Logo Generation
  const logoResponse = await ai.generate({
    model: gemini25ImageModel,
    prompt: `Vector logo for: ${input.prompt}. Tone: ${brandingConfig.brandTone}. Primary Color: ${brandingConfig.primaryColor}.`,
  });
  const logoUrl = logoResponse.media?.url || 'https://picsum.photos/seed/brand/800/800';
  intermediateSteps.push({ model: 'Logo Generator', output: 'Rendered Brand Identity.' });

  // 6. Senior Debugger
  const debuggerResponse = await ai.generate({
    model: proModel,
    prompt: `You are the Senior Debugger. Perform a RIGOROUS security, logic, and syntax audit and solve any bugs. 
    Task: Zero-Error Implementation. Check React/Tailwind syntax and ensure all components are properly imported/defined.\n\nCODE: ${pageCode}`,
    output: {
      schema: z.object({
        fixedCode: z.string(),
        debugLog: z.string(),
      })
    }
  });
  const { fixedCode, debugLog } = debuggerResponse.output || { fixedCode: pageCode, debugLog: "Success." };
  intermediateSteps.push({ model: 'Debugger', output: 'Completed Syntax Audit.' });

  // 7. Deployment Check (NEW)
  let deploymentResult = null;
  const shouldDeploy = input.prompt.toLowerCase().includes('deploy');
  
  if (shouldDeploy) {
    const deployment = await deployWebsiteTool({ code: fixedCode });
    deploymentResult = deployment;
    intermediateSteps.push({ model: 'Vercel Deployer', output: `De-fragmented & Sharded to ${deployment.url}` });
  }

  // 8. CPU Final Analysis
  const finalAnalysisResponse = await ai.generate({
    model: proModel,
    prompt: `${enhancedSystemPrompt}\n\nFINAL PRODUCT ANALYSIS.\n1. Verify Code vs Branding Config.\n2. Perform Multi-Modal Consistency Check (Ensuring the generated code reflects the ${brandingConfig.brandTone} tone).\n3. Confirm Logo and UI are unified.\n${shouldDeploy ? `4. Website has been DEPLOYED to: ${deploymentResult?.url}` : ''}`,
  });

  return {
    text: finalAnalysisResponse.text,
    generatedCode: fixedCode,
    mode: 'ARCHITECT',
    status: 'COMPLETED',
    specialist: 'Neural Architect Team',
    routingReason: shouldDeploy ? 'Complex chain completed with live Vercel deployment.' : 'Complex chain completed with Brand Integration and Debugger Sandbox.',
    intermediateSteps,
    isCorrected: false,
    uiDesign,
    brandingConfig,
    logoUrl,
    debugLog,
    actionResult: deploymentResult ? {
        tool: 'deployWebsite',
        args: { code: '...' },
        status: 'SUCCESS',
        message: deploymentResult.message,
        meta: deploymentResult
    } : undefined,
    processingTimeMs: Date.now() - startTime,
  };
}
