import { useQuery, useQueryClient } from '@tanstack/react-query';
import { documentsApi } from '../api/documentsApi';
export function useDocuments(params = {}) { return useQuery({ queryKey: ['documents', params], queryFn: () => documentsApi.list(params), staleTime: 20000 }); }
export function useDocumentDashboard() { return useQuery({ queryKey: ['documents-dashboard'], queryFn: documentsApi.dashboard, staleTime: 20000 }); }
export function useRefreshDocuments() { const qc = useQueryClient(); return () => { qc.invalidateQueries({ queryKey: ['documents'] }); qc.invalidateQueries({ queryKey: ['documents-dashboard'] }); }; }
