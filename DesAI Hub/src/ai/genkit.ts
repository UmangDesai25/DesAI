import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance configured with Google AI plugin.
 * OpenAI plugin removed to support "One Model Only" (Gemini) requirement.
 */
export const ai = genkit({
  plugins: [
    googleAI(),
  ],
});

/**
 * Stable Model Identifiers for Genkit 1.x
 * All models are routed to Gemini 2.5 Flash as requested for the "One API Key" setup.
 */

export const gemini25Flash = 'googleai/gemini-2.5-flash';
export const gemini25Pro = 'googleai/gemini-2.5-pro';

// Tiered model strategy: Flash for lightweight tasks, Pro for deep reasoning (mapped to Flash for free tier stability)
export const flashModel = gemini25Flash;
export const proModel = gemini25Flash;

export const stitchApiKey = process.env.STITCH_API_KEY || '';

// Specialized Models
export const gemini25ImageModel = 'googleai/gemini-2.5-flash-image';
export const gemini25TTSModel = 'googleai/gemini-2.5-flash-preview-tts';

// Veo Models
export const veo3Model = 'googleai/veo-3.0-generate-preview';
export const veo2Model = 'googleai/veo-2.0-generate-001';
export const textEmbedding004 = 'googleai/text-embedding-004';

// Redirect all former OpenAI calls to Gemini 2.5 Flash
export const gpt4o = gemini25Flash;
export const gpt4oMini = gemini25Flash;
export const dallE3 = gemini25Flash; // Note: This will use Gemini's image generation logic if called
