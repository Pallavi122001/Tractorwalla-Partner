import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@api';

const STALE_TIME = 1000 * 60 * 30; // 30 minutes staleTime for static catalog data
const GC_TIME = 1000 * 60 * 60; // 1 hour cache validation lifetime

export const useCatalogBrands = (enabled: boolean = true) => {
  return useQuery<{ ok: boolean; brands: any[] }, Error>({
    queryKey: ['catalog', 'brands'],
    queryFn: () => catalogApi.getBrands(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });
};
