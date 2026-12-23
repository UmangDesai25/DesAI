
import { z } from 'genkit';
import { CustomLoopNodeSchema } from './custom-loop.types';

export const CpuOrchestratorModeSchema = z.enum(['FAST', 'EXPERT', 'ARCHITECT', 'TRUST', 'ACTION']);
export type CpuOrchestratorMode = z.infer<typeof CpuOrchestratorModeSchema>;

export const CpuOrchestratorStatusSchema = z.enum(['IN_PROGRESS', 'PENDING_HUMAN_REVIEW', 'COMPLETED', 'FAILED']);
export type CpuOrchestratorStatus = z.infer<typeof CpuOrchestratorStatusSchema>;

export const CpuOrchestratorIntermediateStepSchema = z.object({
  model: z.string(),
  output: z.string(),
});

export const BrandenburgConfigSchema = z.object({
  primaryColor: z.string().describe('Hex code for the primary brand color.'),
  secondaryColor: z.string().describe('Hex code for the secondary brand color.'),
  accentColor: z.string().describe('Hex code for the accent brand color.'),
  backgroundColor: z.string().describe('Hex code for the background color.'),
  textColor: z.string().describe('Hex code for the text color.'),
  headingFont: z.string().describe('Font family for headings (e.g., Inter, Montserrat).'),
  bodyFont: z.string().describe('Font family for body text (e.g., Roboto, Open Sans).'),
  brandTone: z.string().describe('Short description of the brand personality (e.g., Professional, Bold, Playful).'),
});
export type BrandenburgConfig = z.infer<typeof BrandenburgConfigSchema>;

export const CpuOrchestratorInputSchema = z.object({
  prompt: z.string().describe('The user\'s prompt.'),
  mode: CpuOrchestratorModeSchema.default('FAST').describe('The processing mode: FAST (direct), EXPERT (sequential specialist), ARCHITECT (website builder), or TRUST (parallel Neural Trust Network).'),
  nodes: z.array(CustomLoopNodeSchema).optional().describe('The ordered sequence of AI models for EXPERT or TRUST mode.'),
  imageInput: z.string().optional().describe('Optional base64 image or URL for Vision-Mode (Sketch-to-Production).'),
  userId: z.string().optional().describe('The ID of the authenticated user.'),
  humanFeedback: z.string().optional().describe('Feedback from the user for the TRUST mode refinement step.'),
  isVerificationRequired: z.boolean().optional().default(false).describe('Whether to force a human-in-the-loop verification step.'),
  existingDraft: z.string().optional().describe('Existing draft text for the TRUST mode resume step.'),
  previousTrustVerdict: z.string().optional().describe('The Trust-verified draft from a previous turn for thread continuity.'),
  intermediateSteps: z.array(CpuOrchestratorIntermediateStepSchema).optional().describe('Previous intermediate steps for resumption.'),
});
export type CpuOrchestratorInput = z.infer<typeof CpuOrchestratorInputSchema>;

export const CpuOrchestratorOutputSchema = z.object({
  text: z.string().describe('The final AI response text.'),
  generatedCode: z.string().optional().describe('Isolate React/Tailwind code for the Live Neural Canvas.'),
  mode: CpuOrchestratorModeSchema,
  status: CpuOrchestratorStatusSchema,
  specialist: z.string().describe('The model that generated the core content.'),
  routingReason: z.string().describe('The reason for model selection or chain execution.'),
  intermediateSteps: z.array(CpuOrchestratorIntermediateStepSchema).optional().describe('All intermediate answers from the chain.'),
  arenaDebate: z.array(z.object({
    model: z.string(),
    argument: z.string(),
  })).optional().describe('Parallel responses from the 3 models in TRUST mode.'),
  auditReport: z.string().optional().describe('The CPU\'s final verification/refinement report.'),
  isCorrected: z.boolean().default(false).describe('Whether the CPU had to correct the chain\'s output.'),
  
  // Architect Mode Specific Fields
  uiDesign: z.string().optional().describe('UI/UX design guidelines and components.'),
  logoUrl: z.string().optional().describe('URL of the generated brand logo.'),
  brandingCatalog: z.string().optional().describe('Branding and color palette catalog.'),
  brandingConfig: BrandenburgConfigSchema.optional().describe('Structured Brand Kit (JSON) for automatic code integration.'),
  debugLog: z.string().optional().describe('Log of bugs found and issues resolved by the debugger.'),
  
  actionResult: z.object({
    tool: z.string(),
    args: z.any(),
    status: z.enum(['SUCCESS', 'FAILED']),
    message: z.string(),
    meta: z.any().optional(),
  }).optional().describe('Details of the autonomous action performed.'),
  
  processingTimeMs: z.number().describe('Total time taken for the reasoning cycle.'),
});
export type CpuOrchestratorOutput = z.infer<typeof CpuOrchestratorOutputSchema>;
