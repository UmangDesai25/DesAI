'use server';
/**
 * @fileOverview An emergent AI agent that helps users plan a website from an idea.
 * Includes a Claude-inspired security audit layer for debugging and hardening.
 */
import { ai, flashModel, proModel } from '@/ai/genkit';
import { z } from 'genkit';
import {
  EmergentWebsiteInputSchema,
  EmergentWebsiteOutputSchema,
  type EmergentWebsiteInput,
  type EmergentWebsiteOutput,
} from './emergent-website.types';

export async function planWebsite(
  input: EmergentWebsiteInput
): Promise<EmergentWebsiteOutput> {
  return emergentWebsiteFlow(input);
}

// Agent 1: The Concept Refiner
const conceptAgent = ai.definePrompt({
  name: 'conceptRefiner',
  model: flashModel,
  prompt: `You are a product strategist. A user has a website idea. Refine it into a single, clear, and compelling concept.
  
  User's Idea: "{{idea}}"
  
  Refined Concept:`,
  output: {
    schema: z.object({
      refinedConcept: z.string(),
    }),
  },
});

// Agent 2: The Website Planner
const planningAgent = ai.definePrompt({
  name: 'websitePlanner',
  model: flashModel,
  prompt: `You are a user experience designer. Based on the website concept below, identify the essential pages and core features needed for a successful launch.
  
  Website Concept: "{{concept}}"
  
  List 3-5 key pages and 3-5 core features.`,
  output: {
    schema: z.object({
      keyPages: z.array(z.string()),
      coreFeatures: z.array(z.string()),
    }),
  },
});

// Agent 3: The Architect
const architectAgent = ai.definePrompt({
  name: 'websiteArchitect',
  model: proModel,
  prompt: `You are a solutions architect who loves the Next.js ecosystem. Based on the website concept below, recommend a full technical stack. It must be based on Next.js, React, Tailwind CSS, and Firebase for the backend.
  
  Website Concept: "{{concept}}"
  
  Briefly describe the recommended stack.`,
  output: {
    schema: z.object({
      techStack: z.string(),
    }),
  },
});

// Agent 4: Claude-Inspired Security Auditor (The Debugger)
const securityAgent = ai.definePrompt({
  name: 'securityAuditor',
  model: proModel,
  prompt: `You are a Senior Security Engineer and Lead Debugger. Your persona is inspired by Claude: helpful, honest, harmless, and technically precise.
  
  Audit the following website blueprint for security vulnerabilities, data privacy issues, and architectural flaws.
  
  CONCEPT: {{concept}}
  FEATURES: {{features}}
  TECH STACK: {{stack}}
  
  Provide a structured audit including:
  1. Potential Security Risks (e.g., OWASP Top 10 concerns)
  2. Data Privacy Hardening (e.g., PII handling)
  3. Debugging Recommendations (How to test for these issues)
  
  Return the audit in Markdown format.`,
  output: {
    schema: z.object({
      securityAudit: z.string(),
    }),
  },
});

const emergentWebsiteFlow = ai.defineFlow(
  {
    name: 'emergentWebsiteFlow',
    inputSchema: EmergentWebsiteInputSchema,
    outputSchema: EmergentWebsiteOutputSchema,
  },
  async (input) => {
    // Step 1: Refine the idea
    const conceptResponse = await conceptAgent({ idea: input.idea });
    const refinedConcept = conceptResponse.output?.refinedConcept;
    if (!refinedConcept) throw new Error('Concept refinement failed.');

    // Step 2: Plan pages/features and architect stack in parallel
    const [planningResponse, architectResponse] = await Promise.all([
      planningAgent({ concept: refinedConcept }),
      architectAgent({ concept: refinedConcept }),
    ]);

    const { keyPages, coreFeatures } = planningResponse.output || {};
    if (!keyPages || !coreFeatures) throw new Error('Website planning failed.');

    const { techStack } = architectResponse.output || {};
    if (!techStack) throw new Error('Tech stack recommendation failed.');

    // Step 3: Run the Security Audit (The Debugging Layer)
    const securityResponse = await securityAgent({
      concept: refinedConcept,
      features: coreFeatures.join(', '),
      stack: techStack,
    });

    const securityAudit = securityResponse.output?.securityAudit;
    if (!securityAudit) throw new Error('Security audit failed.');

    return {
      refinedConcept,
      keyPages,
      coreFeatures,
      techStack,
      securityAudit,
    };
  }
);
