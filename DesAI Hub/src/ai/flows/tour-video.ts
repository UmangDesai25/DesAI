'use server';
/**
 * @fileOverview A flow to generate a cinematic conceptual video for the product tour.
 * Uses the Veo 2.0 model for stable, high-performance video generation.
 */
import { ai, veo2Model } from '@/ai/genkit';
import { z } from 'genkit';

const TourVideoInputSchema = z.object({
  concept: z.string().describe('The concept to visualize in the video.'),
});
export type TourVideoInput = z.infer<typeof TourVideoInputSchema>;

const TourVideoOutputSchema = z.object({
  videoUrl: z.string().describe('The data URI of the generated tour video.'),
});
export type TourVideoOutput = z.infer<typeof TourVideoOutputSchema>;

export async function generateTourVideo(input: TourVideoInput): Promise<TourVideoOutput> {
  return generateTourVideoFlow(input);
}

const generateTourVideoFlow = ai.defineFlow(
  {
    name: 'generateTourVideoFlow',
    inputSchema: TourVideoInputSchema,
    outputSchema: TourVideoOutputSchema,
  },
  async (input) => {
    // Switching to Veo 2.0 for stability and performance matching Gemini 2.5 Flash
    let { operation } = await ai.generate({
      model: veo2Model,
      prompt: `A professional, high-tech cinematic shot of ${input.concept}. 
               The aesthetic should be clean, futuristic, and represent advanced artificial 
               intelligence collaborating with human ingenuity. Blue and white tones, smooth movement.`,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      }
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      if (!operation.done) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const videoPart = operation.output?.message?.content.find((p) => !!p.media);
    if (!videoPart?.media?.url) {
      throw new Error('Failed to find the generated video URL');
    }

    // Download and base64 encode
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(`${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch video content');
    }

    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    return {
      videoUrl: `data:video/mp4;base64,${base64}`,
    };
  }
);
