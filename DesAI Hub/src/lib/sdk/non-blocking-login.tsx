'use client';
import { type SupabaseClient } from '@supabase/supabase-js';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(desai: SupabaseClient): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT await it internally for non-blocking UI.
  if (desai.auth.signInAnonymously) {
    desai.auth.signInAnonymously();
  }
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(desai: SupabaseClient, email: string, password: string): void {
  // CRITICAL: Call signUp directly. Do NOT await it.
  desai.auth.signUp({ email, password });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(desai: SupabaseClient, email: string, password: string): void {
  // CRITICAL: Call signInWithPassword directly.
  desai.auth.signInWithPassword({ email, password });
}
