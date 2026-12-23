'use client';
    
import { errorEmitter } from './error-emitter';
import { BackendPermissionError, type SecurityRuleContext } from './errors';

/**
 * Compatibility type for legacy Firebase-style references.
 */
export interface LegacyRef {
  path: string;
  id?: string;
  table?: string;
}

/**
 * Compatibility helper to create a document reference object.
 */
export function doc(desai: any, table: string, id: string): LegacyRef {
  return { path: `${table}/${id}`, id, table };
}

/**
 * Helper to extract table and id from a ref or path.
 */
function parseRef(ref: string | LegacyRef): { table: string; id?: string; path: string } {
  if (typeof ref === 'string') {
    const parts = ref.split('/');
    return {
      table: parts[0],
      id: parts[1],
      path: ref
    };
  }
  
  // If it's an object, assume it's a LegacyRef or similar
  const path = ref.path;
  const parts = path.split('/');
  return {
    table: parts[0],
    id: parts[1] || ref.id,
    path: path
  };
}

/**
 * Initiates a set operation (upsert in Supabase).
 */
export async function setDocumentNonBlocking(desai: any, ref: string | LegacyRef, data: any) {
  const { table, id, path } = parseRef(ref);
  
  desai.from(table).upsert({ id, ...data }).then(({ error }: any) => {
    if (error) {
      errorEmitter.emit(
        'permission-error',
        new BackendPermissionError({
          path: path,
          operation: 'write',
          requestResourceData: data,
        } satisfies SecurityRuleContext)
      )
    }
  });
}

/**
 * Initiates an insert operation.
 */
export function addDocumentNonBlocking(desai: any, ref: string | LegacyRef, data: any) {
  const { table, path } = parseRef(ref);
  
  desai.from(table).insert(data).then(({ error }: any) => {
    if (error) {
      errorEmitter.emit(
        'permission-error',
        new BackendPermissionError({
          path: path,
          operation: 'create',
          requestResourceData: data,
        } satisfies SecurityRuleContext)
      )
    }
  });
}

/**
 * Initiates an update operation.
 */
export function updateDocumentNonBlocking(desai: any, ref: string | LegacyRef, data: any) {
  const { table, id, path } = parseRef(ref);
  
  if (!id) {
    console.error("updateDocumentNonBlocking: No ID found for update on", table);
    return;
  }

  desai.from(table).update(data).eq('id', id).then(({ error }: any) => {
    if (error) {
      errorEmitter.emit(
        'permission-error',
        new BackendPermissionError({
          path: path,
          operation: 'update',
          requestResourceData: data,
        } satisfies SecurityRuleContext)
      )
    }
  });
}

/**
 * Initiates a delete operation.
 */
export function deleteDocumentNonBlocking(desai: any, ref: string | LegacyRef) {
  const { table, id, path } = parseRef(ref);
  
  if (!id) {
    console.error("deleteDocumentNonBlocking: No ID found for delete on", table);
    return;
  }

  desai.from(table).delete().eq('id', id).then(({ error }: any) => {
    if (error) {
      errorEmitter.emit(
        'permission-error',
        new BackendPermissionError({
          path: path,
          operation: 'delete',
        } satisfies SecurityRuleContext)
      )
    }
  });
}
