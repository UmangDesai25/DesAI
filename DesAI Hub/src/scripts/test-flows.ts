import dotenv from 'dotenv';
dotenv.config();

import { executeCpuOrchestrator } from '../ai/flows/cpu-orchestrator';
import { runBrainstormChain } from '../ai/flows/brainstorm-chain';
import { runVirtualIncubator } from '../ai/flows/virtual-incubator';
import { planWebsite } from '../ai/flows/emergent-website';
import { validateAnswer } from '../ai/flows/validate-answer';
import { executeWithRectify } from '../ai/rectify-loop';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function retry<T>(fn: () => Promise<T>, retries = 5, delayMs = 20000): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (e: any) {
      attempt++;
      if (attempt >= retries) {
        throw e;
      }
      const match = e.message.match(/Please retry in (\d+(\.\d+)?)s/i);
      if (match) {
        const waitSeconds = parseFloat(match[1]);
        const sleepMs = Math.ceil(waitSeconds * 1000) + 3000;
        console.warn(`  [Retry ${attempt}/${retries}] Rate limited. Waiting ${sleepMs / 1000}s...`);
        await delay(sleepMs);
      } else {
        console.warn(`  [Retry ${attempt}/${retries}] Encountered error: ${e.message}. Retrying in ${delayMs / 1000}s...`);
        await delay(delayMs);
      }
    }
  }
}

async function runTests() {
  console.log("=== DESAI HUB FLOW TESTING INITIATED ===");

  const userId = "test-user-id-123";

  // 1. Test executeWithRectify
  console.log("\n1. Testing executeWithRectify (Flash)...");
  try {
    const rectifyRes = await retry(() => executeWithRectify("Calculate 15 + 27", false));
    console.log("✓ executeWithRectify Success!");
    console.log("Primary Output:", rectifyRes.primaryOutput?.substring(0, 100));
  } catch (e: any) {
    console.error("✗ executeWithRectify Failed:", e.message);
  }

  console.log("Waiting 60s to respect rate limits...");
  await delay(60000);

  // 2. Test executeCpuOrchestrator (FAST)
  console.log("\n2. Testing executeCpuOrchestrator (FAST)...");
  try {
    const fastRes = await retry(() => executeCpuOrchestrator({
      prompt: "Who was Alan Turing?",
      mode: 'FAST',
      userId,
      isVerificationRequired: false
    }));
    console.log("✓ FAST Mode Success!");
    console.log("Response text:", fastRes.text?.substring(0, 100));
  } catch (e: any) {
    console.error("✗ FAST Mode Failed:", e.message);
  }

  console.log("Waiting 60s to respect rate limits...");
  await delay(60000);

  // 3. Test executeCpuOrchestrator (TRUST)
  console.log("\n3. Testing executeCpuOrchestrator (TRUST)...");
  try {
    const trustRes = await retry(() => executeCpuOrchestrator({
      prompt: "State the first law of thermodynamics.",
      mode: 'TRUST',
      userId,
      nodes: ['gemini', 'chatgpt'],
      isVerificationRequired: false
    }));
    console.log("✓ TRUST Mode Success!");
    console.log("Response text:", trustRes.text?.substring(0, 100));
  } catch (e: any) {
    console.error("✗ TRUST Mode Failed:", e.message);
  }

  console.log("Waiting 60s to respect rate limits...");
  await delay(60000);

  // 4. Test runBrainstormChain
  console.log("\n4. Testing runBrainstormChain...");
  try {
    const brainstormRes = await retry(() => runBrainstormChain({
      topic: "A localized weather app for farmers in central India"
    }));
    console.log("✓ runBrainstormChain Success!");
    console.log("Initial Ideas count:", brainstormRes.initialIdeas?.length);
    console.log("Analysis snippet:", brainstormRes.analysis?.substring(0, 100));
  } catch (e: any) {
    console.error("✗ runBrainstormChain Failed:", e.message);
  }

  console.log("Waiting 60s to respect rate limits...");
  await delay(60000);

  // 5. Test runVirtualIncubator
  console.log("\n5. Testing runVirtualIncubator...");
  try {
    const incubatorRes = await retry(() => runVirtualIncubator({
      topic: "E-learning for visual designers"
    }));
    console.log("✓ runVirtualIncubator Success!");
    console.log("Startup Idea:", incubatorRes.startupIdea);
    console.log("MVP Scoped Features:", incubatorRes.mvpFeatures?.length);
  } catch (e: any) {
    console.error("✗ runVirtualIncubator Failed:", e.message);
  }

  console.log("Waiting 60s to respect rate limits...");
  await delay(60000);

  // 6. Test planWebsite
  console.log("\n6. Testing planWebsite...");
  try {
    const websiteRes = await retry(() => planWebsite({
      idea: "A peer-to-peer book swapping web application"
    }));
    console.log("✓ planWebsite Success!");
    console.log("Refined Concept:", websiteRes.refinedConcept);
    console.log("Tech Stack:", websiteRes.techStack);
  } catch (e: any) {
    console.error("✗ planWebsite Failed:", e.message);
  }

  console.log("Waiting 60s to respect rate limits...");
  await delay(60000);

  // 7. Test validateAnswer
  console.log("\n7. Testing validateAnswer...");
  try {
    const validateRes = await retry(() => validateAnswer({
      question: "What is the capital of France?",
      answer: "The capital of France is Paris."
    }));
    console.log("✓ validateAnswer Success!");
    console.log("isValid:", validateRes.isValid, "Reason:", validateRes.reason);
  } catch (e: any) {
    console.error("✗ validateAnswer Failed:", e.message);
  }

  console.log("\n=== FLOW TESTING COMPLETE ===");
}

runTests().catch(console.error);
