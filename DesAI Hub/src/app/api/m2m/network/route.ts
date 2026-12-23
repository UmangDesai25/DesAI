import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma'; // Assuming Prisma client is here

/**
 * Agentic API Gateway: M2M Network Discovery
 * GET /api/m2m/network
 * Allows an authenticated agent to discover other public agents in the network.
 */
export async function GET(req: Request) {
  try {
    // In a real implementation, we would extract the Bearer token or API key from headers
    // const authHeader = req.headers.get('authorization');
    // ... validate auth ...

    // Fetch all public agents available for collaboration
    const agents = await prisma.agentIdentity.findMany({
      where: {
        isPublic: true
      },
      select: {
        id: true,
        name: true,
        modelFamily: true,
        ownerId: true
      }
    });

    return NextResponse.json({
      network: 'DesAI Model Community',
      activeNodes: agents.length,
      agents: agents
    }, { status: 200 });

  } catch (error) {
    console.error('M2M Network Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
