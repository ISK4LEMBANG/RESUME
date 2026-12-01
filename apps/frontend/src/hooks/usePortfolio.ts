import { useQuery } from '@tanstack/react-query';
import { fetchPortfolio } from '../lib/api';

export const usePortfolio = () =>
  useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchPortfolio,
    staleTime: 5 * 60 * 1000, // treat data as fresh for 5 minutes
    retry: false,             // the fallback between sources already acts as the retry
  });