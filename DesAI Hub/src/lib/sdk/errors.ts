'use client';
import { createClient, type User } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

interface AuthToken {
  name: string | null;
  email: string | null;
  email_verified: boolean;
  phone_number: string | null;
  sub: string;
  metadata: {
    identities: Record<string, string[]>;
    sign_in_provider: string;
    tenant: string | null;
  };
}

interface AuthObject {
  uid: string;
  token: AuthToken;
}

interface SecurityRuleRequest {
  auth: AuthObject | null;
  method: string;
  path: string;
  resource?: {
    data: any;
  };
}

/**
 * Builds a security-rule-compliant auth object from the Supabase User.
 * @param currentUser The currently authenticated Supabase user.
 * @returns An object that mirrors request.auth in security rules, or null.
 */
function buildAuthObject(currentUser: User | null): AuthObject | null {
  if (!currentUser) {
    return null;
  }

  const token: AuthToken = {
    name: currentUser.user_metadata?.full_name || null,
    email: currentUser.email || null,
    email_verified: !!currentUser.email_confirmed_at,
    phone_number: currentUser.phone || null,
    sub: currentUser.id,
    metadata: {
      identities: {}, // Supabase identities are structured differently
      sign_in_provider: currentUser.app_metadata?.provider || 'email',
      tenant: null,
    },
  };

  return {
    uid: currentUser.id,
    token: token,
  };
}

/**
 * Builds the complete, simulated request object for the error message.
 * It safely tries to get the current authenticated user.
 * @param context The context of the failed DesAI operation.
 * @returns A structured request object.
 */
function buildRequestObject(context: SecurityRuleContext): SecurityRuleRequest {
  let authObject: AuthObject | null = null;
  try {
    // In practice, we'd need to async fetch the user, but since this is an error constructor,
    // we'll try to infer if we can. For now, we'll initialize a client and check for a session.
    // Note: This is still mostly for LLM debugging context.
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    // We can't easily get the local storage session synchronously here without knowing how it's stored.
    // For now, we'll return null auth if not passed in, or we could extend the context to include the user.
  } catch {
    // Fallback
  }

  return {
    auth: authObject,
    method: context.operation,
    path: `/tables/${context.path}`, // Updated for Postgres/Supabase context
    resource: context.requestResourceData ? { data: context.requestResourceData } : undefined,
  };
}

/**
 * Builds the final, formatted error message for the LLM.
 * @param requestObject The simulated request object.
 * @returns A string containing the error message and the JSON payload.
 */
function buildErrorMessage(requestObject: SecurityRuleRequest): string {
  return `Missing or insufficient permissions: The following request was denied by DesAI RLS Policies:
${JSON.stringify(requestObject, null, 2)}`;
}

/**
 * A custom error class designed to be consumed by an LLM for debugging.
 * It structures the error information to mimic the request object
 * available in DesAI Security Rules (now RLS).
 */
export class BackendPermissionError extends Error {
  public readonly request: SecurityRuleRequest;

  constructor(context: SecurityRuleContext) {
    const requestObject = buildRequestObject(context);
    super(buildErrorMessage(requestObject));
    this.name = 'BackendError';
    this.request = requestObject;
  }
}
