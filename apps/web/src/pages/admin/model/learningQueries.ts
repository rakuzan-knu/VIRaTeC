import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { AdminLearningFilters, AdminLearningRow } from '@viratec/contracts';
import {
  fetchLearnerReport,
  fetchLearners,
  fetchLearnersExport,
  fetchLearningMistakes,
} from '../api/adminApi';
import { buildMistakeRows, downloadGroupCsv } from '../lib/groupReport';
import { useLearningReportMessages } from './learningMessages';
import { adminKeys } from './queries';

export const useLearners = (page: number, filters: AdminLearningFilters) =>
  useQuery({
    queryKey: adminKeys.learners(page, filters),
    queryFn: () => fetchLearners(page, filters),
    placeholderData: keepPreviousData,
  });

export const useLearnerReport = (userId: string) =>
  useQuery({
    queryKey: adminKeys.learner(userId),
    queryFn: () => fetchLearnerReport(userId),
  });

export const useLearningMistakes = (filters: AdminLearningFilters) =>
  useQuery({
    queryKey: adminKeys.mistakes(filters),
    queryFn: async () => buildMistakeRows(await fetchLearningMistakes(filters)),
    placeholderData: keepPreviousData,
  });

export function useGroupExport(
  filters: AdminLearningFilters,
  describe: (row: AdminLearningRow) => (string | number)[],
) {
  const t = useLearningReportMessages();
  return useMutation({
    mutationFn: async () => {
      downloadGroupCsv(await fetchLearnersExport(filters), describe, t);
    },
  });
}
