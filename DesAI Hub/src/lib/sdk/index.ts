/**
 * Core SDK Barrel File
 */

export * from './init';
export * from './provider';
export * from './DesAI/use-collection';
export * from './DesAI/use-doc';
export * from './errors';
export * from './error-emitter';
export * from './auth/use-user';
export * from './non-blocking-updates';
export type { SupabaseClient as Firestore, User } from '@supabase/supabase-js';
export type { SupabaseClient as FirebaseApp } from '@supabase/supabase-js';
