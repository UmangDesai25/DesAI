
import { ai } from '@/ai/genkit';
import { z } from 'genkit';

/**
 * Tool: Send Email
 */
export const sendEmailTool = ai.defineTool(
  {
    name: 'sendEmail',
    description: 'Sends an email to a specified recipient.',
    inputSchema: z.object({
      to: z.string().email().describe('Recipient email address'),
      subject: z.string().describe('Email subject line'),
      body: z.string().describe('Email message content'),
    }),
    outputSchema: z.object({
      status: z.enum(['SUCCESS', 'FAILED']),
      message: z.string(),
    }),
  },
  async (input) => {
    console.log(`[ACTION] Sending email to ${input.to}...`);
    // Simulated delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    return {
      status: 'SUCCESS',
      message: `Email successfully sent to ${input.to} with subject: "${input.subject}".`,
    } as const;
  }
);

/**
 * Tool: Add Calendar Event
 */
export const addCalendarEventTool = ai.defineTool(
  {
    name: 'addCalendarEvent',
    description: 'Adds an event to the user\'s calendar.',
    inputSchema: z.object({
      title: z.string().describe('Event title'),
      startTime: z.string().describe('ISO string or human readable date for start time'),
      description: z.string().optional().describe('Event description'),
    }),
    outputSchema: z.object({
      status: z.enum(['SUCCESS', 'FAILED']),
      message: z.string(),
    }),
  },
  async (input) => {
    console.log(`[ACTION] Adding calendar event: ${input.title}...`);
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    return {
      status: 'SUCCESS',
      message: `Event "${input.title}" added to calendar for ${input.startTime}.`,
    } as const;
  }
);

/**
 * Tool: Post to Instagram
 */
export const postToInstagramTool = ai.defineTool(
  {
    name: 'postToInstagram',
    description: 'Posts content to Instagram.',
    inputSchema: z.object({
      caption: z.string().describe('The post caption'),
      imageUrl: z.string().optional().describe('URL of the image to post. If not provided, a default brand image will be used.'),
    }),
    outputSchema: z.object({
      status: z.enum(['SUCCESS', 'FAILED']),
      message: z.string(),
    }),
  },
  async (input) => {
    console.log(`[ACTION] Posting to Instagram: ${input.caption}...`);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    return {
      status: 'SUCCESS',
      message: `Successfully posted to Instagram with caption: "${input.caption}".`,
    } as const;
  }
);

/**
 * Tool: Deploy Website
 */
export const deployWebsiteTool = ai.defineTool(
  {
    name: 'deployWebsite',
    description: 'Deploys generated React/Tailwind code to a live staging URL.',
    inputSchema: z.object({
      code: z.string().describe('The React/Tailwind code to deploy'),
      projectId: z.string().optional().describe('Optional project unique identifier'),
    }),
    outputSchema: z.object({
      status: z.enum(['SUCCESS', 'FAILED']),
      url: z.string(),
      message: z.string(),
    }),
  },
  async (input) => {
    console.log(`[ACTION] Deploying website code (${input.code.length} bytes)...`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const randomId = Math.random().toString(36).substring(7);
    const deployUrl = `https://desai-deploy-${randomId}.vercel.app`;
    
    return {
      status: 'SUCCESS',
      url: deployUrl,
      message: `Website deployed successfully! Access it at: ${deployUrl}`,
    } as const;
  }
);

export const systemTools = [
    sendEmailTool,
    addCalendarEventTool,
    postToInstagramTool,
    deployWebsiteTool
];
