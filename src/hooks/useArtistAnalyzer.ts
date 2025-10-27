import { useState, useCallback } from 'react';

export const useArtistAnalyzer = <T, P extends any[]>(
  analyzerFn: (...args: P) => Promise<[T | null, Error | null]>
) => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(
    async (...args: P) => {
      setIsLoading(true);
      setError(null);
      setData(null);
      
      const [result, error] = await analyzerFn(...args);
      
      setIsLoading(false);
      if (error) {
        setError(error.message);
      } else {
        setData(result);
      }
    },
    [analyzerFn]
  );

  return { data, isLoading, error, analyze, setData };
};