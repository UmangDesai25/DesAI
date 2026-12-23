'use server';
/**
 * @fileOverview A multi-step AI brainstorming flow.
 */
import { ai, flashModel } from '@/ai/genkit';
import { z } from 'genkit';
import {
  BrainstormChainInputSchema,
  BrainstormChainOutputSchema,
  type BrainstormChainInput,
  type BrainstormChainOutput,
} from './brainstorm-chain.types';

export async function runBrainstormChain(
  input: BrainstormChainInput
): Promise<BrainstormChainOutput> {
  return brainstormFlow(input);
}

const brainstormPrompt = ai.definePrompt({
  name: 'brainstormer',
  model: flashModel,
  prompt: `You are a creative brainstormer. Given the topic "{{topic}}", generate a list of 3 distinct and innovative ideas.`,
  output: {
    schema: z.object({
      ideas: z.array(z.string()).describe('A list of 3 creative ideas.'),
    }),
  },
});

const analysisPrompt = ai.definePrompt({
  name: 'analyst',
  model: flashModel,
  prompt: `You are a startup analyst. Elaborate on the following idea: "{{idea}}". Outline its main strengths and potential weaknesses.`,
  output: {
    schema: z.object({
      analysis: z.string().describe('A detailed analysis of the idea.'),
    }),
  },
});

const critiquePrompt = ai.definePrompt({
  name: 'critic',
  model: flashModel,
  prompt: `You are a skeptical critic. Review the following analysis: "{{analysis}}". Identify hidden risks and suggest concrete improvements.`,
  output: {
    schema: z.object({
      critique: z.string().describe('A critical review with actionable suggestions.'),
    }),
  },
});

const brainstormFlow = ai.defineFlow(
  {
    name: 'brainstormChainFlow',
    inputSchema: BrainstormChainInputSchema,
    outputSchema: BrainstormChainOutputSchema,
  },
  async (input) => {
    // Step 1: Brainstorm initial ideas
    const brainstormResponse = await brainstormPrompt({ topic: input.topic });
    const initialIdeas = brainstormResponse.output?.ideas;
    if (!initialIdeas || initialIdeas.length === 0) {
      throw new Error('Brainstorming step failed to produce ideas.');
    }
    const bestIdea = initialIdeas[0];

    // Step 2: Analyze the best idea
    const analysisResponse = await analysisPrompt({ idea: bestIdea });
    const analysis = analysisResponse.output?.analysis;
    if (!analysis) {
      throw new Error('Analysis step failed.');
    }

    // Step 3: Critique the analysis
    const critiqueResponse = await critiquePrompt({ analysis: analysis });
    const critique = critiqueResponse.output?.critique;
    if (!critique) {
      throw new Error('Critique step failed.');
    }

    return {
      initialIdeas,
      analysis,
      critique,
    };
  }
);
