import { useQuery } from '@tanstack/react-query';
import { loadUnitContent } from '../lib/content';

export const useUnitContent = (index: number, enabled = true) =>
  useQuery({
    queryKey: ['learning-content', index],
    queryFn: () => loadUnitContent(index),
    staleTime: Infinity,
    enabled,
  });
