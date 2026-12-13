import type { LearningCertificate, MyLearningCertificate } from '@viratec/contracts';
import { api } from '@/shared/api/apiClient';

export const fetchMyCertificate = () =>
  api.get<MyLearningCertificate>('/users/me/learning/certificate');

export const fetchCertificate = (code: string) =>
  api.get<LearningCertificate>(`/learning/certificates/${encodeURIComponent(code)}`);
