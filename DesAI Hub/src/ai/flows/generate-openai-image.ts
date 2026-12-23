
'use server';
/**
 * @fileOverview A flow to generate an image using OpenAI's DALL-E 3 model.
 */
import { ai, dallE3 } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateOpenAIImageInputSchema = z.object({
  prompt: z.string().describe('The description of the image to generate.'),
});
export type GenerateOpenAIImageInput = z.infer<typeof GenerateOpenAIImageInputSchema>;

const GenerateOpenAIImageOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI or URL of the generated image.'),
});
export type GenerateOpenAIImageOutput = z.infer<typeof GenerateOpenAIImageOutputSchema>;

export async function generateOpenAIImage(input: GenerateOpenAIImageInput): Promise<GenerateOpenAIImageOutput> {
  return generateOpenAIImageFlow(input);
}

const generateOpenAIImageFlow = ai.defineFlow(
  {
    name: 'generateOpenAIImageFlow',
    inputSchema: GenerateOpenAIImageInputSchema,
    outputSchema: GenerateOpenAIImageOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: dallE3,
      prompt: input.prompt,
    });
    
    if (!media?.url) {
      throw new Error('OpenAI Image generation failed to return a URL.');
    }

    return { imageUrl: media.url };
  }
);
