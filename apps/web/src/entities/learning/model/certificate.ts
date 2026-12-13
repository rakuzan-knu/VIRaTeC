import { useQuery } from '@tanstack/react-query';
import { fetchCertificate, fetchMyCertificate } from '../api/certificateApi';
import { learningKeys } from './queries';

export function useMyCertificate(userId: string | null) {
  return useQuery({
    queryKey: [...learningKeys.all, 'certificate', userId],
    queryFn: fetchMyCertificate,
    enabled: userId !== null,
  });
}

export const useCertificate = (code: string) =>
  useQuery({
    queryKey: [...learningKeys.all, 'verify', code],
    queryFn: () => fetchCertificate(code),
    retry: false,
  });
