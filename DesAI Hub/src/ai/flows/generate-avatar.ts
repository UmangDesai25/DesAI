'use server';
/**
 * @fileOverview A flow to generate a user avatar from a text prompt.
 *
 * - generateAvatar - A function that handles avatar image generation.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateAvatarInputSchema,
  type GenerateAvatarInput,
  GenerateAvatarOutputSchema,
  type GenerateAvatarOutput,
} from './generate-avatar.types';

export async function generateAvatar(input: GenerateAvatarInput): Promise<GenerateAvatarOutput> {
  return generateAvatarFlow(input);
}

const generateAvatarFlow = ai.defineFlow(
  {
    name: 'generateAvatarFlow',
    inputSchema: GenerateAvatarInputSchema,
    outputSchema: GenerateAvatarOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `Generate a square avatar based on the following description. The style should be modern and suitable for a user profile picture. Do not include any text in the image. Prompt: ${input.prompt}`,
      config: {
        // You can add more specific configurations here if needed
      },
    });
    
    if (!media || !media.url) {
      throw new Error('Image generation failed to return a URL.');
    }

    return { imageUrl: media.url };
  }
);
