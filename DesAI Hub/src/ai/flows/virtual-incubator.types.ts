/**
 * @fileOverview Type definitions for the Virtual Startup Incubator flow.
 */
import { z } from 'genkit';

export const VirtualIncubatorInputSchema = z.object({
  topic: z.string().describe('The initial topic or industry for the startup idea.'),
});
export type VirtualIncubatorInput = z.infer<typeof VirtualIncubatorInputSchema>;

export const VirtualIncubatorOutputSchema = z.object({
  startupIdea: z.string().describe('A concise, one-sentence startup idea generated from the topic.'),
  marketAnalysis: z.object({
    targetAudience: z.string().describe('A description of the ideal target audience.'),
    competitors: z.string().describe('A brief analysis of potential competitors.'),
    uniqueSellingProposition: z.string().describe('What makes this idea unique in the market.'),
  }).describe('Analysis performed by the Market Analyst agent.'),
  mvpFeatures: z.array(z.string()).describe('A list of 3-5 core features for the Minimum Viable Product (MVP), as defined by the Product Manager agent.'),
  technicalPlan: z.object({
    suggestedStack: z.string().describe('The recommended tech stack (e.g., Next.js, Firebase, Tailwind CSS).'),
    coreComponents: z.array(z.string()).describe('A list of the main UI/backend components needed.'),
    dataModel: z.string().describe('A brief description of the primary data models required.'),
  }).describe('Technical plan from the Solutions Architect agent.'),
  elevatorPitch: z.string().describe('A compelling, one-paragraph elevator pitch from the Marketer agent.'),
});
export type VirtualIncubatorOutput = z.infer<typeof VirtualIncubatorOutputSchema>;
