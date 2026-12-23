'use client';

import { useState, useEffect } from 'react';
import { useDesAI } from '../provider';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: Error | null;      // Error object, or null.
}

/**
 * React hook to subscribe to a Supabase table in real-time.
 * 
 * @template T Optional type for document data. Defaults to any.
 * @param {string} table - The Supabase table name.
 * @param {any} queryBuilder - (Optional) A function that takes a Supabase query and modifies it.
 * @param {any[]} dependencies - (Optional) Dependency array to re-fetch/re-subscribe.
 * @returns {UseCollectionResult<T>} Object with data, isLoading, error.
 */
export function useCollection<T = any>(
  table: string | null | undefined,
  queryBuilder?: (query: any) => any,
  dependencies: any[] = []
): UseCollectionResult<T> {
  const desai = useDesAI();
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!desai || !table) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      setError(null);

      let query = desai.from(table).select('*');
      if (queryBuilder) {
        query = queryBuilder(query);
      }

      const { data: results, error: fetchError } = await query;

      if (fetchError) {
        console.error(`Supabase fetch error [${table}]:`, fetchError);
        setError(new Error(fetchError.message));
        setData(null);
      } else {
        setData(results as WithId<T>[]);
      }
      setIsLoading(false);
    };

    fetchData();

    // Subscribe to changes
    const channel = desai
      .channel(`table-db-changes-${table}-${Math.random()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: table },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      desai.removeChannel(channel);
    };
  }, [table, desai, ...dependencies]);

  return { data: data as any, isLoading, error };
}
