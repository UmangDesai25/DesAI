'use client';

import { useState, useEffect, useMemo } from 'react';
import { useDesAI } from '../provider';

/** Utility type to add an 'id' field to a given type T. */
type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useDoc hook.
 * @template T Type of the document data.
 */
export interface UseDocResult<T> {
  data: WithId<T> | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: Error | null;      // Error object, or null.
}

/**
 * React hook to subscribe to a single Supabase row in real-time.
 * Supports table/id args, reference object {path: string}, or path string.
 */
export function useDoc<T = any>(
  tableOrRef: string | any | null | undefined,
  idOrUndefined?: string | null | undefined
): UseDocResult<T> {
  const desai = useDesAI();
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Extract table and id from inputs
  const { table, id } = useMemo(() => {
    if (!tableOrRef) return { table: null, id: null };
    
    if (typeof tableOrRef === 'string') {
      if (idOrUndefined) {
        return { table: tableOrRef, id: idOrUndefined };
      }
      const parts = tableOrRef.split('/');
      return { table: parts[0], id: parts[1] || null };
    }
    
    if (typeof tableOrRef === 'object' && tableOrRef.path) {
      const parts = tableOrRef.path.split('/');
      return { table: parts[0], id: parts[1] || null };
    }
    
    return { table: null, id: null };
  }, [tableOrRef, idOrUndefined]);

  useEffect(() => {
    if (!desai || !table || !id) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    const fetchDoc = async () => {
      setIsLoading(true);
      setError(null);

      const { data: result, error: fetchError } = await desai
        .from(table)
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          // Row not found
          setData(null);
        } else {
          console.error(`Supabase fetch error [${table}:${id}]:`, fetchError);
          setError(new Error(fetchError.message));
          setData(null);
        }
      } else {
        setData(result as WithId<T>);
      }
      setIsLoading(false);
    };

    fetchDoc();

    // Subscribe to changes for this specific row
    const channel = desai
      .channel(`doc-db-changes-${table}-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: table, filter: `id=eq.${id}` },
        () => {
          fetchDoc();
        }
      )
      .subscribe();

    return () => {
      desai.removeChannel(channel);
    };
  }, [table, id, desai]);

  return { data, isLoading, error };
}
