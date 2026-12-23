'use server';
/**
 * @fileOverview A flow to generate cinematic videos using the stable Veo 2.0 model.
 *
 * - generateVideo - A function that handles the video generation process.
 * - GenerateVideoInput - The input type for the generateVideo function.
 * - GenerateVideoOutput - The return type for the generateVideo function.
 */

import { ai, veo2Model } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('The prompt describing the video to generate, including dialogue and cinematic details.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoUrl: z.string().describe('The data URI of the generated video (mp4).'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

export async function generateVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}

const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async (input) => {
    // Using Veo 2.0 for production-grade stability
    let { operation } = await ai.generate({
      model: veo2Model,
      prompt: input.prompt,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      }
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Poll the operation status until the video is ready
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      if (!operation.done) {
        // Wait 10 seconds before next check
        await new Promise((resolve) => setTimeout(resolve, 10000));
      }
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const videoPart = operation.output?.message?.content.find((p) => !!p.media);
    if (!videoPart?.media?.url) {
      throw new Error('Failed to find the generated video URL in the model output');
    }

    // Fetch the video content and convert to base64 for client delivery
    const fetch = (await import('node-fetch')).default;
    const videoResponse = await fetch(`${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`);
    
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video from Google servers: ${videoResponse.statusText}`);
    }

    const arrayBuffer = await videoResponse.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    return {
      videoUrl: `data:video/mp4;base64,${base64}`,
    };
  }
);
