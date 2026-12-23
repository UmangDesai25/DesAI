/**
 * @fileOverview Type definitions for the Emergent Website Builder flow.
 */
import { z } from 'genkit';

export const EmergentWebsiteInputSchema = z.object({
  idea: z.string().describe('The user\'s initial idea for a website.'),
});
export type EmergentWebsiteInput = z.infer<typeof EmergentWebsiteInputSchema>;

export const EmergentWebsiteOutputSchema = z.object({
  refinedConcept: z.string().describe('A clear, concise concept for the website, refined from the user\'s initial idea.'),
  keyPages: z.array(z.string()).describe('A list of the essential pages the website should have (e.g., Home, About, Contact, Products).'),
  coreFeatures: z.array(z.string()).describe('A list of core features for the website (e.g., User Authentication, Shopping Cart, Blog).'),
  techStack: z.string().describe('The recommended technical stack for building this website.'),
  securityAudit: z.string().describe('A Claude-inspired security audit and debugging report for the technical plan.'),
});
export type EmergentWebsiteOutput = z.infer<typeof EmergentWebsiteOutputSchema>;
