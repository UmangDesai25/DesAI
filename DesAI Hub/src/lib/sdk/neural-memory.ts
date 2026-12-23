import { ai, flashModel } from '@/ai/genkit';
import { type SupabaseClient as Firestore } from '@supabase/supabase-js';

export interface NeuralMemory {
    id?: string;
    userId: string;
    content: string; // Mapping 'text' from DB to 'content' for internal use if needed, but keeping interface consistent
    metadata?: Record<string, any>;
    createdAt: any;
}

/**
 * Saves a new fact or preference into the user's long-term Neural Memory.
 */
export async function saveMemory(desai: Firestore, userId: string, content: string, metadata: Record<string, any> = {}) {
    if (!userId || !content.trim()) return null;

    return await desai.from('Memory').insert({
        userId,
        text: content,
        // Prisma schema doesn't have metadata, so we might need to skip or JSON stringify if added later
    });
}

/**
 * Recalls relevant memories based on the current prompt context.
 * Performs a Hybrid Semantic Pruning Pass:
 * 1. Fetches the last 30 user memories (Non-Vector).
 * 2. Uses a fast AI model (Flash) to prune and rank the most relevant items for the current prompt.
 */
export async function recallMemories(desai: Firestore, userId: string, prompt: string, limitCount = 5) {
    if (!userId || !prompt.trim()) return [];

    // 1. Fetch the User's Most Recent Memories (Knowledge Graph Base)
    const { data: results, error } = await desai
        .from('Memory')
        .select('*')
        .eq('userId', userId)
        .order('createdAt', { ascending: false })
        .limit(30);

    if (error || !results || results.length === 0) return [];

    const rawMemories = results.map(row => ({
        id: row.id,
        content: row.text, // Mapping DB 'text' to 'content' for the AI moderator
    }));

    // 2. Semantic Pruning Pass (AI Moderator)
    const response = await ai.generate({
        model: flashModel,
        prompt: `You are the Neural Memory Moderator. 
        TASK: Rank the top ${limitCount} memories relevant to the user prompt. 
        Ignore memories that are purely conversational noise or redundant.
        
        USER PROMPT: "${prompt}"
        
        KNOWLEDGE GRAPH FRAGMENTS:
        ${rawMemories.map((m, i) => `[ID: ${i}] ${m.content}`).join('\n')}
        
        Return ONLY the IDs of the relevant memories as a comma-separated list. If none are relevant, return "NONE".`,
    });

    const relevantIdsInput = response.text?.trim() || "NONE";
    if (relevantIdsInput === "NONE") return [];

    const relevantIds = relevantIdsInput.split(',')
        .map(id => parseInt(id.trim()))
        .filter(id => !isNaN(id));

    // 3. Return the Final Pruned Knowledge
    return relevantIds.map(idx => rawMemories[idx]).filter(Boolean);
}
