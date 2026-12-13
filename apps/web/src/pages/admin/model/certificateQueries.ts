import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchCertificateRows,
  issueCertificateRequest,
  revokeCertificateRequest,
} from '../api/adminApi';
import { adminKeys } from './queries';

const certificateKey = [...adminKeys.all, 'certificates'] as const;

export function useCertificateRows() {
  return useQuery({ queryKey: certificateKey, queryFn: fetchCertificateRows });
}

export function useCertificateMutations() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: certificateKey });
  const issue = useMutation({ mutationFn: issueCertificateRequest, onSuccess });
  const revoke = useMutation({ mutationFn: revokeCertificateRequest, onSuccess });
  return { issue, revoke };
}
