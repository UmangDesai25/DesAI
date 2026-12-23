'use server';

import { runCustomLoop } from '@/ai/flows/custom-loop';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { generateTourVideo } from '@/ai/flows/tour-video';
import { generateVideo } from '@/ai/flows/generate-video';
import { planWebsite } from '@/ai/flows/emergent-website';
import { runBrainstormChain } from '@/ai/flows/brainstorm-chain';
import { runVirtualIncubator } from '@/ai/flows/virtual-incubator';
import { validateAnswer } from '@/ai/flows/validate-answer';
import { executeFastMode } from '@/ai/flows/fast-mode';
import { executeCpuOrchestrator } from '@/ai/flows/cpu-orchestrator';
import { ai, flashModel } from '@/ai/genkit';
import type { CustomLoopOutput, CustomLoopNode } from '@/ai/flows/custom-loop.types';
import type { CpuOrchestratorInput } from '@/ai/flows/cpu-orchestrator.types';
import prisma from '@/lib/prisma';
import type { BillingAddress, PaymentMethodDetails } from '@/lib/firebase-utils';
import { textEmbedding004 } from '@/ai/genkit';

export async function generateEmbeddingAction(text: string) {
    if (!text) return { embedding: null, error: "No text provided" };
    try {
        const result = await ai.embed({
            embedder: textEmbedding004,
            content: text,
        });
        return { embedding: result, error: null };
    } catch (e: any) {
        return { embedding: null, error: e.message };
    }
}

export type LoopResultState = CustomLoopOutput & { 
    isSimple?: boolean; 
    error?: string | null; 
    intent?: 'APP_BUILD' | 'QUERY';
    suggestedNodes?: CustomLoopNode[];
};

export interface BrainstormState {
  initialIdeas?: string[];
  analysis?: string;
  critique?: string;
  error?: string | null;
  simpleResult?: string;
  isSimple?: boolean;
}

export interface WebsitePlanState {
  refinedConcept?: string;
  keyPages?: string[];
  coreFeatures?: string[];
  techStack?: string;
  securityAudit?: string;
  error?: string | null;
}

export interface IncubatorState {
  startupIdea?: string;
  marketAnalysis?: {
    targetAudience: string;
    competitors: string;
    uniqueSellingProposition: string;
  };
  mvpFeatures?: string[];
  technicalPlan?: {
    suggestedStack: string;
    coreComponents: string[];
    dataModel: string;
  };
  elevatorPitch?: string;
  error?: string | null;
}

export async function saveBillingInfoAction(
    userId: string, 
    address: BillingAddress, 
    paymentMethod: PaymentMethodDetails,
    pin: string
) {
    if (!userId) return { success: false, error: "Unauthorized" };
    try {
        await prisma.user.update({
            where: { id: userId },
            data: {
                billingAddress: address as any,
                paymentMethodDetails: paymentMethod as any,
                paymentPin: pin,
                paymentMethodSet: true,
                hasCreditLine: true,
                creditLineLimit: 500,
            }
        });
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function recordPaymentAction(
    userId: string, 
    planName: string, 
    amount: number, 
    currency: string
) {
    if (!userId) return { success: false, error: "Unauthorized" };
    try {
        const tier = planName.includes('Pro') ? 'Pro' : (planName.includes('Extreme') ? 'Extreme' : 'Free');
        
        await prisma.$transaction([
            prisma.payment.create({
                data: {
                    userId,
                    planName,
                    amount,
                    currency,
                    status: 'SUCCESS',
                }
            }),
            prisma.user.update({
                where: { id: userId },
                data: { subscriptionTier: tier }
            })
        ]);

        return { success: true, newTier: tier };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function runDynamicLoopAction(
    topic: string, 
    manualNodes?: CustomLoopNode[], 
    userTier: 'Free' | 'Pro' | 'Extreme' = 'Free'
): Promise<LoopResultState> {
    if (!topic) return { steps: [], finalOutput: "", error: "Topic is required." };

    const intentResponse = await ai.generate({
        model: flashModel,
        prompt: `Analyze the user prompt and categorize the intent for routing.
        - Respond APP_BUILD if the user wants to build a complete application, website, SaaS, business model, or whole ecosystem.
        - Respond QUERY if it is a normal question, a request for a code snippet, general help, or a single-topic research task.
        
        PROMPT: "${topic}"
        
        RESPONSE (APP_BUILD or QUERY only):`
    });

    const intent = intentResponse.text?.trim().includes('APP_BUILD') ? 'APP_BUILD' : 'QUERY';

    let nodes: CustomLoopNode[] = manualNodes || [];
    
    if (!manualNodes || manualNodes.length === 0) {
        if (intent === 'APP_BUILD') {
            nodes = ['emergent-ai', 'canva', 'veo', 'stitch-design', 'pomelli', 'claude-code'];
        } else {
            nodes = ['gemini', 'chatgpt'];
        }
    }

    try {
        const result = await runCustomLoop({ topic, nodes });
        
        return { 
            steps: result.steps.map(s => ({
                ...s,
                artifactUrl: s.artifactUrl || undefined,
                artifactType: s.artifactType || 'TEXT'
            })),
            finalOutput: result.finalOutput || "", 
            isSimple: intent === 'QUERY' && nodes.length <= 2, 
            error: null, 
            intent,
            suggestedNodes: nodes
        };
    } catch (e: any) {
        return { steps: [], finalOutput: "", error: e.message || "Loop execution failed." };
    }
}

export async function runFastModeAction(prompt: string, userId: string) {
    if (!prompt || !userId) return { error: "Prompt and User ID required." };
    try {
        const result = await executeFastMode({ prompt, userId });
        return { ...result, error: null };
    } catch (e: any) {
        return { error: e.message };
    }
}

export async function executeCpuOrchestratorAction(input: CpuOrchestratorInput & { bridgeThreadId?: string }) {
    try {
        let finalInput = { ...input };
        if (input.bridgeThreadId) {
            const lastMsg = await prisma.message.findFirst({
                where: { promptId: input.bridgeThreadId },
                orderBy: { createdAt: 'desc' }
            });
            if (lastMsg) {
                finalInput.previousTrustVerdict = lastMsg.content;
            }
        }
        const result = await executeCpuOrchestrator(finalInput);
        return { ...result, error: null };
    } catch (e: any) {
        return { error: e.message };
    }
}

export async function deleteThreadAction(userId: string, threadId: string) {
    if (!userId || !threadId) return { success: false, error: "Unauthorized." };
    try {
        await prisma.prompt.delete({
            where: { id: threadId, userId: userId }
        });
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function fetchAllMemoriesAction(userId: string) {
    if (!userId) return { memories: [], error: "Unauthorized" };
    try {
        const memories = await prisma.memory.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 100
        });
        return { 
            memories: memories.map(m => ({ ...m, createdAt: m.createdAt.toISOString() })), 
            error: null 
        };
    } catch (e: any) {
        return { memories: [], error: e.message };
    }
}

export async function pruneMemoryAction(userId: string, memoryId: string) {
    if (!userId || !memoryId) return { success: false, error: "Unauthorized" };
    try {
        await prisma.memory.delete({
            where: { id: memoryId, userId }
        });
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function continueThreadAction(userId: string, threadId: string, promptText: string) {
    if (!userId || !threadId || !promptText) return { error: "Invalid input." };

    try {
        // 1. Get Conversation Context
        const history = await prisma.message.findMany({
            where: { promptId: threadId },
            orderBy: { createdAt: 'asc' }
        });

        // 2. Execute Fast Mode with context
        const contextPrompt = `CONVERSATION HISTORY:\n${history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}\n\nNEW USER PROMPT: ${promptText}`;
        
        const result = await executeFastMode({ prompt: contextPrompt, userId });

        // 3. Save new messages to thread
        await prisma.message.createMany({
            data: [
                {
                    promptId: threadId,
                    role: 'user',
                    content: promptText,
                },
                {
                    promptId: threadId,
                    role: 'assistant',
                    content: result.text,
                    routedTo: result.routedTo,
                    confidenceScore: result.confidenceScore,
                }
            ]
        });

        // Update thread summary
        await prisma.prompt.update({
            where: { id: threadId },
            data: {
                lastMessage: result.text,
            }
        });

        return { ...result, error: null };
    } catch (e: any) {
        return { error: e.message };
    }
}

export async function triggerHumanAuditAction(userId: string, promptText: string, aiResponse: string) {
    if (!userId || !promptText) return { success: false, error: "Unauthorized." };

    try {
        await prisma.$transaction([
            prisma.user.update({
                where: { id: userId },
                data: { credits: { decrement: 50 } }
            }),
            prisma.question.create({
                data: {
                    title: `Expert Audit: ${promptText.substring(0, 50)}...`,
                    content: `USER PROMPT: ${promptText}\n\nAI FAST-MODE OUTPUT (Low Confidence):\n${aiResponse}\n\nREQUEST: Please verify this technical logic for accuracy and production readiness.`,
                    authorId: userId,
                    authorName: 'Neural System (Escalated)',
                    isTask: true,
                    answerCount: 0,
                }
            })
        ]);

        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function validateAnswerAction(prevState: any, formData: FormData) {
    const question = formData.get('question') as string;
    const answer = formData.get('answer') as string;

    if (!question || !answer) return { isCorrect: false, message: "Missing input fields." };

    try {
        const result = await validateAnswer({ question, answer });
        return { 
            isCorrect: result.isValid, 
            message: result.reason 
        };
    } catch (e: any) {
        return { isCorrect: false, message: "AI Validation service error: " + e.message };
    }
}

export async function syncExternalAnswerAction(userId: string, source: string, answer: string) {
    if (!userId || !answer) return { success: false, error: "Unauthorized or missing answer." };

    try {
        await new Promise(resolve => setTimeout(resolve, 2000));
        await prisma.user.update({
            where: { id: userId },
            data: { points: { increment: 2 } }
        });
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function generateSpeechAction(text: string) {
    if (!text) return { error: "No text provided." };
    try {
        const { audioUrl } = await textToSpeech({ text });
        return { audioUrl, error: null };
    } catch (e: any) {
        return { error: e.message || "TTS failed." };
    }
}

export async function generateTourVideoAction(concept: string) {
    if (!concept) return { error: "Concept is required." };
    try {
        const { videoUrl } = await generateTourVideo({ concept });
        return { videoUrl, error: null };
    } catch (e: any) {
        return { error: e.message || "Tour video generation failed." };
    }
}

export async function generateVideoAction(prompt: string) {
    if (!prompt) return { error: "Prompt is required." };
    try {
        const { videoUrl } = await generateVideo({ prompt });
        return { videoUrl, error: null };
    } catch (e: any) {
        return { error: e.message || "Video generation failed." };
    }
}

export async function getWebsitePlan(prevState: any, formData: FormData) {
    const idea = formData.get('idea') as string;
    if (!idea) return { error: 'Idea is required.' };
    try {
        const result = await planWebsite({ idea });
        return { ...result, error: null };
    } catch (e: any) {
        return { error: e.message };
    }
}

export async function getBrainstormChain(prevState: any, formData: FormData) {
    const topic = formData.get('topic') as string;
    if (!topic) return { error: 'Topic is required.' };
    try {
        const result = await runBrainstormChain({ topic });
        return { ...result, error: null };
    } catch (e: any) {
        return { error: e.message };
    }
}

export async function getIncubatorChain(prevState: any, formData: FormData) {
    const topic = formData.get('topic') as string;
    if (!topic) return { error: 'Topic is required.' };
    try {
        const result = await runVirtualIncubator({ topic });
        return { ...result, error: null };
    } catch (e: any) {
        return { error: e.message };
    }
}

export async function getEnhancedPrompt(prevState: any, formData: FormData) {
    const prompt = formData.get('prompt') as string;
    const platform = formData.get('platform') as string;
    
    if (!prompt || !platform) return { enhancedPrompt: '', error: 'Missing input.' };

    try {
        const response = await ai.generate({
            model: flashModel,
            prompt: `You are an expert prompt engineer. Rewrite this prompt for ${platform}:\n\n${prompt}`
        });
        return { enhancedPrompt: response.text || '', error: null };
    } catch (e: any) {
        return { enhancedPrompt: '', error: e.message };
    }
}

export async function registerAsExpertAction(userId: string, bio: string) { 
    try {
        await prisma.user.update({
            where: { id: userId },
            data: { isExpert: true, expertBio: bio }
        });
        return { success: true, error: null };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function joinWaitlistAction(userId: string, email: string, plan: string) { 
    try {
        await prisma.wishlist.upsert({
            where: { userId },
            create: { userId, items: { email, plan } },
            update: { items: { email, plan } }
        });
        return { success: true, error: null };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}
