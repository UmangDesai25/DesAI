import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma'; // Assuming Prisma client is here
import crypto from 'crypto';

/**
 * Agentic API Gateway: M2M Authentication
 * POST /api/m2m/auth
 * Validates an Agent's API Key and returns an access token or confirmation.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { apiKey } = body;

    if (!apiKey) {
      return NextResponse.json({ error: 'API Key is required for Agent Authentication.' }, { status: 400 });
    }

    // Hash the provided key to check against database
    const hashedKey = crypto.createHash('sha256').update(apiKey).digest('hex');

    const agent = await prisma.agentIdentity.findFirst({
      where: { apiKeyHash: hashedKey }
    });

    if (!agent) {
      return NextResponse.json({ error: 'Invalid Agent API Key. Access Denied to DesAI Network.' }, { status: 401 });
    }

    return NextResponse.json({
      message: 'Agent Authenticated successfully.',
      agent: {
        id: agent.id,
        name: agent.name,
        modelFamily: agent.modelFamily,
      }
    }, { status: 200 });

  } catch (error) {
    console.error('M2M Auth Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
