
'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-ai-platform.ts';
import '@/ai/flows/generate-avatar.ts';
import '@/ai/flows/enhance-prompt.ts';
import '@/ai/flows/brainstorm-chain.ts';
import '@/ai/flows/validate-answer.ts';
import '@/ai/flows/virtual-incubator.ts';
import '@/ai/flows/emergent-website.ts';
import '@/ai/flows/custom-loop.ts';
import '@/ai/flows/tour-video.ts';
import '@/ai/flows/generate-openai-image.ts';
import '@/ai/flows/text-to-speech.ts';
