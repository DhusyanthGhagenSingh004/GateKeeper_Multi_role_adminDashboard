import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => api.get('/api/dashboard/summary').then((r) => r.data),
  });
}
