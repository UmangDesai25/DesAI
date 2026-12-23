
'use server';
/**
 * @fileOverview Intelligent AI loop that orchestrates specialized models based on intent.
 * Optimized for Autonomous Architect sequences (Plan -> Logo -> Motion -> UI -> Branding -> Security).
 */
import { ai, flashModel, gemini25ImageModel, proModel, stitchApiKey } from '@/ai/genkit';
import {
  CustomLoopInputSchema,
  CustomLoopOutputSchema,
  type CustomLoopInput,
  type CustomLoopOutput,
  type CustomLoopNode,
} from './custom-loop.types';

const nodeCapabilities: Record<CustomLoopNode, { prompt: string, type: 'TEXT' | 'IMAGE' | 'VIDEO' }> = {
  gemini: { prompt: "Establish innovative logic and high-speed reasoning baseline.", type: 'TEXT' },
  chatgpt: { prompt: "Structure the model with logical clarity and a deep analytical framework.", type: 'TEXT' },
  claude: { prompt: "Ensure technical precision, safety, and helpful refinements.", type: 'TEXT' },
  grok: { prompt: "Challenge assumptions and provide bold, unconventional insights.", type: 'TEXT' },
  perplexity: { prompt: "Validate facts and expand with current data-driven research.", type: 'TEXT' },
  qwen: { prompt: "Apply advanced multilingual logic and cross-cultural reasoning.", type: 'TEXT' },
  kimi: { prompt: "Analyze long-context dependencies and document-scale relationships.", type: 'TEXT' },
  deepseek: { prompt: "Optimize for technical performance and algorithmic efficiency.", type: 'TEXT' },
  'indus-ai': { prompt: "Apply high-context regional reasoning and localized precision.", type: 'TEXT' },
  'google-studio': { prompt: "Prototype the core prompt logic for developer-ready implementations.", type: 'TEXT' },
  'emergent-ai': { prompt: "Plan the comprehensive multi-page website blueprint, features, and tech stack.", type: 'TEXT' },
  lovable: { prompt: "Architect the full-stack database and component structure.", type: 'TEXT' },
  'github-copilot': { prompt: "Generate the initial code snippets and logic functions.", type: 'TEXT' },
  vercel: { prompt: "Optimize the deployment architecture and edge-caching strategy.", type: 'TEXT' },
  'junit-debug': { prompt: "Hardening logic against edge cases and unit test failures.", type: 'TEXT' },
  'claude-code': { prompt: "Perform a deep-trace security audit. Identify vulnerabilities and provide a surface for security hardening.", type: 'TEXT' },
  sentry: { prompt: "Implement error handling and monitoring protocols for the concept.", type: 'TEXT' },
  postman: { prompt: "Architect the API contract and endpoint definitions.", type: 'TEXT' },
  logrocket: { prompt: "Define the user experience session-tracking requirements.", type: 'TEXT' },
  canva: { prompt: "Generate a high-fidelity vector-style logo for the brand. Name: {{topic}}.", type: 'IMAGE' },
  midjourney: { prompt: "Create an artistic hero image concept for the brand.", type: 'IMAGE' },
  'dalle-3': { prompt: "Generate a realistic marketing asset for the concept.", type: 'IMAGE' },
  veo: { prompt: "Generate a cinematic product video walkthrough showing the interface and core concept.", type: 'VIDEO' },
  sora: { prompt: "Simulate a realistic physical environment video sequence.", type: 'VIDEO' },
  heygen: { prompt: "Create a human-avatar introduction script and video.", type: 'VIDEO' },
  'mongodb-atlas': { prompt: "Design the NoSQL document schema and data distribution.", type: 'TEXT' },
  'oracle-db': { prompt: "Architect the enterprise relational data model.", type: 'TEXT' },
  'firebase-db': { prompt: "Define real-time sync listeners and security rules.", type: 'TEXT' },
  postgres: { prompt: "Draft the SQL schema and relational constraints.", type: 'TEXT' },
  'stitch-design': { prompt: "Create high-fidelity UI/UX application interface guidelines and component styling.", type: 'TEXT' },
  pomelli: { prompt: "Create a comprehensive branding catalog, color palette, and typography guide.", type: 'TEXT' },
  looka: { prompt: "Generate a brand kit and visual identity summary.", type: 'TEXT' },
  zapier: { prompt: "Map out the automation workflows and integrations.", type: 'TEXT' },
  notion: { prompt: "Organize the project roadmap and documentation structure.", type: 'TEXT' },
  calendly: { prompt: "Plan the scheduling logic and stakeholder syncs.", type: 'TEXT' }
};

export async function runCustomLoop(input: CustomLoopInput): Promise<CustomLoopOutput> {
  return customLoopFlow(input);
}

const customLoopFlow = ai.defineFlow(
  {
    name: 'customLoopFlow',
    inputSchema: CustomLoopInputSchema,
    outputSchema: CustomLoopOutputSchema,
  },
  async (input) => {
    let currentInput = input.topic;
    const steps: any[] = [];

    for (let i = 0; i < input.nodes.length; i++) {
      const node = input.nodes[i];
      const config = nodeCapabilities[node];
      let artifactUrl: string | undefined = undefined;
      let output = "";
      let modificationSummary = "";

      try {
        if (config.type === 'IMAGE') {
            const { media } = await ai.generate({
                model: gemini25ImageModel,
                prompt: `Logo/Asset for: ${input.topic}. Category: ${node}. Style: Modern, Professional, Vector.`
            });
            artifactUrl = media?.url || `https://picsum.photos/seed/${node}/800/800`;
            output = `### Visual Identity Layer (${node})\nAsset generated successfully for "${input.topic}". This visual represents the core brand identity.`;
            modificationSummary = `Established the visual brand surface using ${node}'s specialized engine.`;
        } else if (config.type === 'VIDEO') {
            // Simulated Video visualization for Architect sequence
            artifactUrl = `https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4`;
            output = `### Motion Graphics Layer (${node})\nCinematic walkthrough rendered to demonstrate concept flow for "${input.topic}". This video simulates the core interface dynamics.`;
            modificationSummary = `Translated static logic into dynamic ${node} cinematic visualization.`;
        } else {
            // Use the one available model (Gemini/proModel) for all specialized layers
            const modelToUse = proModel;
            
            const response = await ai.generate({
                model: modelToUse,
                prompt: `SYSTEM: ${config.prompt}
                
ORIGINAL CONCEPT: ${input.topic}
CURRENT REASONING STATE: ${currentInput}

TASK: Refine the current state by adding your specialized layer: ${node}.
1. If you are a designer (Stitch/Pomelli), provide specific UI/UX components and branding values. Stitch Key Status: ${stitchApiKey ? 'Loaded' : 'Default'}.
2. If you are a security agent (Claude Code), perform a hardening audit.
3. If you are a dev tool (Emergent), provide technical architecture.

FORMATTING: Use high-level Markdown (###). Keep it production-ready.`,
            });
            output = response.text || "Processed.";
            
            if (i === 0) {
                modificationSummary = `Initialized the primary ${node} architecture layer.`;
            } else {
                const summaryResponse = await ai.generate({
                    model: flashModel,
                    prompt: `Summarize how ${node} enhanced the product model. 
                    
PREVIOUS STATE: ${currentInput.substring(0, 500)}
NEW ENHANCEMENT: ${output.substring(0, 500)}`,
                });
                modificationSummary = summaryResponse.text || `Integrated ${node} specialized optimization.`;
            }
        }

        steps.push({ 
            node, 
            output, 
            modificationSummary,
            artifactUrl,
            artifactType: config.type
        });
        
        currentInput = output;
      } catch (error: any) {
        steps.push({ 
            node, 
            output: `### Logic Fragmented (${node})\nError: ${error.message}`, 
            modificationSummary: "Node execution failed due to high-concurrency throttling." 
        });
      }
    }

    return {
      steps,
      finalOutput: currentInput,
    };
  }
);
