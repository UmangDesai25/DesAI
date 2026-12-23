import { ai, flashModel, proModel } from './genkit';

/**
 * Agentic Logic Layer: Recursive Self-Correction Loop
 * 
 * If the primary agent generates an error or fails a test, 
 * the system automatically triggers a secondary agent to critique and fix the logic.
 */

export interface RectifyResult {
  primaryAgent: string;
  primaryOutput: string | null;
  primaryStatus: 'success' | 'error';
  secondaryAgent: string | null;
  secondaryOutput: string | null;
  secondaryStatus: 'rectified' | 'failed' | null;
  finalOutput: string | null;
  errorTrace?: string;
}

/**
 * Executes a prompt with a primary agent. If it fails (e.g. throws error or produces invalid JSON),
 * it routes the failure to a secondary "Critique" agent to fix it.
 */
export async function executeWithRectify(
  prompt: string,
  expectJson: boolean = false
): Promise<RectifyResult> {
  const primaryAgent = flashModel; // Using Gemini 2.5 Flash as primary
  const secondaryAgent = proModel; 

  let primaryOutput: string | null = null;
  let primaryStatus: 'success' | 'error' = 'success';
  let errorTrace: string | undefined = undefined;

  try {
    // 1. Primary Execution
    const response = await ai.generate({
      model: primaryAgent,
      prompt: prompt,
      config: {
        temperature: 0.7,
      }
    });

    primaryOutput = response.text;

    // Validate if JSON is expected
    if (expectJson) {
      try {
        JSON.parse(primaryOutput);
      } catch (e: any) {
        throw new Error(`Invalid JSON output: ${e.message}`);
      }
    }

    return {
      primaryAgent,
      primaryOutput,
      primaryStatus,
      secondaryAgent: null,
      secondaryOutput: null,
      secondaryStatus: null,
      finalOutput: primaryOutput
    };

  } catch (error: any) {
    // Primary failed
    primaryStatus = 'error';
    primaryOutput = primaryOutput || error.message;
    errorTrace = error.stack || error.message;

    // 2. Secondary Execution (Critique & Fix)
    try {
      const critiquePrompt = `
        The primary agent was given the following task:
        """${prompt}"""

        It produced the following output or encountered this error:
        """${primaryOutput}"""
        Error Trace: ${errorTrace}

        Your task is to analyze the failure, critique the logic, and provide the CORRECTED output.
        ${expectJson ? "You MUST output valid JSON." : ""}
      `;

      const secondaryResponse = await ai.generate({
        model: secondaryAgent,
        prompt: critiquePrompt,
        config: {
          temperature: 0.2, // Lower temp for fixing
        }
      });

      const secondaryOutput = secondaryResponse.text;
      
      // Validate fix
      if (expectJson) {
        JSON.parse(secondaryOutput);
      }

      return {
        primaryAgent,
        primaryOutput,
        primaryStatus,
        secondaryAgent,
        secondaryOutput,
        secondaryStatus: 'rectified',
        finalOutput: secondaryOutput,
        errorTrace
      };
    } catch (secondaryError: any) {
      // Secondary also failed
      return {
        primaryAgent,
        primaryOutput,
        primaryStatus,
        secondaryAgent,
        secondaryOutput: secondaryError.message,
        secondaryStatus: 'failed',
        finalOutput: null,
        errorTrace: `${errorTrace} \n\n Secondary Error: ${secondaryError.message}`
      };
    }
  }
}
