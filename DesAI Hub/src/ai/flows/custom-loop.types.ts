import { z } from 'genkit';

export const CustomLoopNodeSchema = z.enum([
  // Chatbots
  'gemini', 'chatgpt', 'claude', 'grok', 'perplexity', 'qwen', 'kimi', 'deepseek', 'indus-ai',
  // Dev Tools
  'google-studio', 'emergent-ai', 'lovable', 'github-copilot', 'vercel',
  // Debugging
  'junit-debug', 'sentry', 'postman', 'logrocket', 'claude-code',
  // Image/Video
  'canva', 'midjourney', 'dalle-3', 'veo', 'sora', 'heygen',
  // Database
  'mongodb-atlas', 'oracle-db', 'firebase-db', 'postgres',
  // Branding
  'stitch-design', 'pomelli', 'looka',
  // Life Tasks
  'zapier', 'notion', 'calendly'
]);
export type CustomLoopNode = z.infer<typeof CustomLoopNodeSchema>;

export const CustomLoopStepResultSchema = z.object({
  node: CustomLoopNodeSchema,
  output: z.string(),
  modificationSummary: z.string().describe('A summary of what this specific model changed.'),
  artifactUrl: z.string().optional().describe('URL for images or videos generated in this step.'),
  artifactType: z.enum(['IMAGE', 'VIDEO', 'TEXT']).default('TEXT')
});

export const CustomLoopInputSchema = z.object({
  topic: z.string().describe('The initial topic or prompt for the custom loop.'),
  nodes: z.array(CustomLoopNodeSchema).describe('The ordered sequence of AI models to execute.'),
});
export type CustomLoopInput = z.infer<typeof CustomLoopInputSchema>;

export const CustomLoopOutputSchema = z.object({
  steps: z.array(CustomLoopStepResultSchema),
  finalOutput: z.string(),
  intent: z.enum(['APP_BUILD', 'QUERY']).optional()
});
export type CustomLoopOutput = z.infer<typeof CustomLoopOutputSchema>;
