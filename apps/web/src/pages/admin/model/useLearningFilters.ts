import { useState } from 'react';
import type { AdminLearningFilters } from '@viratec/contracts';

export function useLearningFilters() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<AdminLearningFilters>({});

  const change = (patch: AdminLearningFilters) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  return {
    page,
    setPage,
    filters: { ...filters, search: filters.search?.trim() || undefined },
    search: filters.search ?? '',
    change,
  };
}
