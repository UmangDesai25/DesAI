import { NextRequest, NextResponse } from 'next/server';
import { ai, flashModel, stitchApiKey } from '@/ai/genkit';

export async function POST(req: NextRequest) {
  try {
    const { prompt, image } = await req.json();

    if (!prompt) {
      return NextResponse.json({ success: false, message: 'Prompt is required.' }, { status: 400 });
    }

    const systemPrompt = `You are the DesAI Canvas Assistant.
Your task is to generate a single, modern, and responsive HTML component page with beautiful styling using inline Tailwind CSS.
- Output ONLY valid, clean, self-contained HTML code.
- Do NOT wrap your output in markdown code blocks like \`\`\`html.
- Do NOT include any comments or notes outside the HTML tag.
- Include Tailwind CSS via the CDN: <script src="https://cdn.tailwindcss.com"></script>.
- Use the 'Inter' or other premium fonts from Google Fonts via link tags in the head.
- Ensure the layout is responsive, looks extremely premium, uses modern gradients, glassmorphism, shadow effects, and hover transitions.
- If the user uploaded an image design, recreate that component or view faithfully in Tailwind code.
- Auth status: ${stitchApiKey ? 'Stitch-Auth-OK' : 'Stitch-Default'}.`;

    // Construct parts array for Genkit generate call
    const promptParts: any[] = [];
    promptParts.push({ text: `Create this user interface component: "${prompt}"` });

    if (image && image.startsWith('data:')) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const contentType = match[1];
        const base64Data = match[2];
        promptParts.push({
          media: {
            url: `data:${contentType};base64,${base64Data}`,
            contentType
          }
        });
      }
    }

    const response = await ai.generate({
      model: flashModel,
      system: systemPrompt,
      prompt: promptParts
    });

    let htmlCode = response.text || '';
    
    // Clean up any stray markdown code blocks in case the LLM returned them
    htmlCode = htmlCode.trim();
    if (htmlCode.startsWith('```html')) {
      htmlCode = htmlCode.substring(7);
    }
    if (htmlCode.startsWith('```')) {
      htmlCode = htmlCode.substring(3);
    }
    if (htmlCode.endsWith('```')) {
      htmlCode = htmlCode.substring(0, htmlCode.length - 3);
    }
    htmlCode = htmlCode.trim();

    return NextResponse.json({ success: true, html: htmlCode });

  } catch (error: any) {
    console.error("Canvas Compiler API Error:", error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to compile component.' }, { status: 500 });
  }
}
