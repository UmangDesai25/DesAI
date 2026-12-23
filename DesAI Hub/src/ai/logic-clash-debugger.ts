/**
 * Agentic Logic Layer: Logic Clash Debugger
 * 
 * Computes differences between primary and secondary model outputs.
 * Provides a "Logic Delta" payload for the UI.
 */

export interface LogicDelta {
  path: string;
  diff: string;
  explanation?: string;
  severity: "low" | "medium" | "high";
}

/**
 * Basic utility to find differences between two text strings or JSON outputs.
 * 
 * @param primary The output from the primary agent (e.g. Gemini)
 * @param secondary The output from the secondary agent (e.g. GPT-4o or OpenClaw)
 * @returns Array of LogicDelta
 */
export function computeLogicClash(primary: string | null, secondary: string | null): LogicDelta[] {
  if (!primary && !secondary) return [];
  if (!primary) return [{ path: 'root', diff: 'Primary output is missing.', severity: 'high' }];
  if (!secondary) return [{ path: 'root', diff: 'Secondary output is missing.', severity: 'high' }];

  const deltas: LogicDelta[] = [];

  // Very simple text diffing for demonstration
  // In a full implementation, we could use the 'diff' library or deep object comparison.
  
  try {
    // Attempt JSON parse
    const pJson = JSON.parse(primary);
    const sJson = JSON.parse(secondary);

    // Simple root level key comparison
    const pKeys = Object.keys(pJson);
    const sKeys = Object.keys(sJson);

    const missingInSecondary = pKeys.filter(k => !sKeys.includes(k));
    const addedInSecondary = sKeys.filter(k => !pKeys.includes(k));

    if (missingInSecondary.length > 0) {
      deltas.push({
        path: 'keys',
        diff: `Removed keys: ${missingInSecondary.join(', ')}`,
        explanation: 'The secondary agent removed these fields.',
        severity: 'medium'
      });
    }

    if (addedInSecondary.length > 0) {
      deltas.push({
        path: 'keys',
        diff: `Added keys: ${addedInSecondary.join(', ')}`,
        explanation: 'The secondary agent added these fields to fix the logic.',
        severity: 'medium'
      });
    }

    // Compare common keys
    const commonKeys = pKeys.filter(k => sKeys.includes(k));
    commonKeys.forEach(k => {
      if (JSON.stringify(pJson[k]) !== JSON.stringify(sJson[k])) {
        deltas.push({
          path: k,
          diff: `Changed from ${JSON.stringify(pJson[k])} to ${JSON.stringify(sJson[k])}`,
          severity: 'high'
        });
      }
    });

  } catch (e) {
    // Fallback to text length or basic string inclusion comparison
    if (primary !== secondary) {
      deltas.push({
        path: 'text',
        diff: `Text mismatch. Primary length: ${primary.length}, Secondary length: ${secondary.length}`,
        explanation: 'The raw text outputs disagree.',
        severity: 'high'
      });
    }
  }

  return deltas;
}
