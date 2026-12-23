'use server';
/**
 * @fileOverview A multi-agent AI system that acts as a virtual startup incubator.
 */
import { ai, flashModel, proModel } from '@/ai/genkit';
import { z } from 'genkit';
import {
  VirtualIncubatorInputSchema,
  VirtualIncubatorOutputSchema,
  type VirtualIncubatorInput,
  type VirtualIncubatorOutput,
} from './virtual-incubator.types';

export async function runVirtualIncubator(
  input: VirtualIncubatorInput
): Promise<VirtualIncubatorOutput> {
  return incubatorFlow(input);
}

// Agent 1: The Idea Generator
const ideaGenPrompt = ai.definePrompt({
  name: 'ideaGenerator',
  model: flashModel,
  prompt: `You are a visionary entrepreneur. Based on the topic "{{topic}}", generate a single, compelling, one-sentence startup idea.`,
  output: {
    schema: z.object({
      startupIdea: z.string(),
    }),
  },
});

// Agent 2: The Market Analyst
const analystPrompt = ai.definePrompt({
  name: 'marketAnalyst',
  model: proModel,
  prompt: `You are a sharp market analyst. For the startup idea "{{startupIdea}}", provide the following:
  1.  **Target Audience**: Who are the primary users?
  2.  **Competitors**: List 2-3 potential competitors and their weaknesses.
  3.  **Unique Selling Proposition**: What makes this idea stand out?`,
  output: {
    schema: z.object({
      marketAnalysis: z.object({
        targetAudience: z.string(),
        competitors: z.string(),
        uniqueSellingProposition: z.string(),
      }),
    }),
  },
});

// Agent 3: The Product Manager
const pmPrompt = ai.definePrompt({
  name: 'productManager',
  model: flashModel,
  prompt: `You are a pragmatic product manager. Based on the startup idea "{{startupIdea}}" and its market analysis, define a Minimum Viable Product (MVP). List exactly 4 core features that are essential for the first version.`,
  output: {
    schema: z.object({
      mvpFeatures: z.array(z.string()),
    }),
  },
});

// Agent 4: The Solutions Architect
const architectPrompt = ai.definePrompt({
  name: 'solutionsArchitect',
  model: proModel,
  prompt: `You are a solutions architect specializing in modern web stacks. For the startup idea "{{startupIdea}}", propose a technical plan.
  - **Suggested Stack**: Recommend a stack, defaulting to Next.js, React, Firebase (for Auth and Firestore), and Tailwind CSS.
  - **Core Components**: List the 3 most critical React components.
  - **Data Model**: Briefly describe the main Firestore collection(s) needed.`,
  output: {
    schema: z.object({
      technicalPlan: z.object({
        suggestedStack: z.string(),
        coreComponents: z.array(z.string()),
        dataModel: z.string(),
      }),
    }),
  },
});

// Agent 5: The Marketer
const marketerPrompt = ai.definePrompt({
  name: 'marketer',
  model: flashModel,
  prompt: `You are a persuasive marketer. Craft a compelling, one-paragraph elevator pitch for the startup idea "{{startupIdea}}", incorporating its unique selling proposition.`,
  output: {
    schema: z.object({
      elevatorPitch: z.string(),
    }),
  },
});


const incubatorFlow = ai.defineFlow(
  {
    name: 'virtualIncubatorFlow',
    inputSchema: VirtualIncubatorInputSchema,
    outputSchema: VirtualIncubatorOutputSchema,
  },
  async (input) => {
    // Step 1: Generate the core idea
    const ideaResponse = await ideaGenPrompt({ topic: input.topic });
    const startupIdea = ideaResponse.output?.startupIdea;
    if (!startupIdea) throw new Error('Idea generation failed.');

    // Step 2: Run Analysis, PM, and Architect in parallel
    const [analysisResponse, pmResponse, architectResponse] = await Promise.all([
      analystPrompt({ startupIdea }),
      pmPrompt({ startupIdea }),
      architectPrompt({ startupIdea }),
    ]);

    const marketAnalysis = analysisResponse.output?.marketAnalysis;
    if (!marketAnalysis) throw new Error('Market analysis failed.');

    const mvpFeatures = pmResponse.output?.mvpFeatures;
    if (!mvpFeatures) throw new Error('MVP feature scoping failed.');

    const technicalPlan = architectResponse.output?.technicalPlan;
    if (!technicalPlan) throw new Error('Technical planning failed.');
    
    // Step 3: Generate the pitch once all other data is available
    const marketerResponse = await marketerPrompt({ startupIdea });
    const elevatorPitch = marketerResponse.output?.elevatorPitch;
    if (!elevatorPitch) throw new Error('Elevator pitch generation failed.');

    return {
      startupIdea,
      marketAnalysis,
      mvpFeatures,
      technicalPlan,
      elevatorPitch,
    };
  }
);
