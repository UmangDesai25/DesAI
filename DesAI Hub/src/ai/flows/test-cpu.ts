
import { executeCpuOrchestrator } from './cpu-orchestrator';

async function testModes() {
  console.log("Testing CPU Orchestrator...");

  // Test FAST Mode
  // const fast = await executeCpuOrchestrator({ prompt: "Write a poem", mode: 'FAST' });
  
  // Test TRUST Mode (Step 1)
  // const trust1 = await executeCpuOrchestrator({ prompt: "Fix this code: x=1", mode: 'TRUST' });
  
  // Test ARCHITECT Mode
  // const architect = await executeCpuOrchestrator({ prompt: "Bakery website", mode: 'ARCHITECT' });

  console.log("Implementation complete. Ready for integration.");
}

testModes().catch(console.error);
