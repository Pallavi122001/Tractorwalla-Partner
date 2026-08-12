import { useMutation, useQuery, useQueryClient, UseMutationOptions, useInfiniteQuery } from '@tanstack/react-query';
import { supplierApi } from '../services/api/supplier.api';
import { QUERY_KEYS } from '../constants/queryKeys';
import { useAuthStore } from '@store/useAuthStore';
import { useNetworkStore } from '@store/useNetworkStore';
import {
  SendSupplierOtpRequest,
  SendSupplierOtpResponse,
  VerifySupplierOtpRequest,
  VerifySupplierOtpResponse,
  SupplierOnboardingStep1Response,
  GetSupplierBrandsResponse,
  SupplierOnboardingStep2Request,
  SupplierOnboardingStep2Response,
  SupplierOnboardingStep3Request,
  SupplierOnboardingStep3Response,
  GetSupplierOnboardingStatusResponse,
  GetSupplierMeResponse,
  GetInventoryCategoriesResponse,
  GetInventorySubcategoriesResponse,
  GetInventoryBrandsResponse,
  GetInventoryBrandModelsResponse,
  GetInventoryProductsResponse,
  AddPartRequest,
  GetSupplierMyPartsResponse,
  GetSupplierMyPartDetailsResponse,
  UpdatePartRequest,
  GetSupplierPartBookingRequestsResponse,
  GetSupplierPartBookingRequestDetailsResponse,
  GetSupplierWalletBalanceResponse,
  GetSupplierWalletTransactionsResponse,
} from '../types/supplier.types';

const STALE_TIME = 1000 * 60 * 5;
const GC_TIME = 1000 * 60 * 30;

export const useSendSupplierOtp = (
  options?: UseMutationOptions<SendSupplierOtpResponse, Error, SendSupplierOtpRequest>
) => {
  return useMutation({
    mutationFn: (data: SendSupplierOtpRequest) => supplierApi.sendOtp(data),
    ...options,
  });
};

export const useVerifySupplierOtp = (
  options?: UseMutationOptions<VerifySupplierOtpResponse, Error, VerifySupplierOtpRequest>
) => {
  const queryClient = useQueryClient();
  const { setTokens, setUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: VerifySupplierOtpRequest) => supplierApi.verifyOtp(data),
    onSuccess: (data, variables, context) => {
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.supplier);

      // Seed Query Caches
      queryClient.setQueryData(QUERY_KEYS.supplier.me, {
        ok: true,
        supplier: data.supplier,
      });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierStep1 = (
  options?: UseMutationOptions<SupplierOnboardingStep1Response, Error, FormData>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (formData: FormData) => supplierApi.submitStep1(formData),
    onSuccess: (data, variables, context) => {
      updateUser(data.supplier);

      queryClient.setQueryData<GetSupplierMeResponse>(QUERY_KEYS.supplier.me, {
        ok: true,
        supplier: data.supplier,
      });

      // Invalidate onboarding status query
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.onboardingStatus });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierBrands = (enabled: boolean = true) => {
  return useQuery<GetSupplierBrandsResponse, Error>({
    queryKey: QUERY_KEYS.supplier.brands,
    queryFn: () => supplierApi.getBrands(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useSupplierStep2 = (
  options?: UseMutationOptions<SupplierOnboardingStep2Response, Error, SupplierOnboardingStep2Request>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: SupplierOnboardingStep2Request) => supplierApi.submitStep2(data),
    onSuccess: (data, variables, context) => {
      updateUser(data.supplier);

      queryClient.setQueryData<GetSupplierMeResponse>(QUERY_KEYS.supplier.me, {
        ok: true,
        supplier: data.supplier,
      });

      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.onboardingStatus });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierStep3 = (
  options?: UseMutationOptions<SupplierOnboardingStep3Response, Error, SupplierOnboardingStep3Request>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: SupplierOnboardingStep3Request) => supplierApi.submitStep3(data),
    onSuccess: (data, variables, context) => {
      updateUser(data.supplier);

      queryClient.setQueryData<GetSupplierMeResponse>(QUERY_KEYS.supplier.me, {
        ok: true,
        supplier: data.supplier,
      });

      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.onboardingStatus });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierOnboardingStatus = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetSupplierOnboardingStatusResponse, Error>({
    queryKey: QUERY_KEYS.supplier.onboardingStatus,
    queryFn: () => supplierApi.getOnboardingStatus(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useSupplierMe = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetSupplierMeResponse, Error>({
    queryKey: QUERY_KEYS.supplier.me,
    queryFn: () => supplierApi.getMe(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useReportSupplierIssue = (
  options?: UseMutationOptions<any, Error, FormData>
) => {
  return useMutation({
    mutationFn: (formData: FormData) => supplierApi.reportIssue(formData),
    ...options,
  });
};

export const useSupplierInventoryCategories = (enabled: boolean = true) => {
  return useQuery<GetInventoryCategoriesResponse, Error>({
    queryKey: ['supplier', 'inventory', 'categories'],
    queryFn: () => supplierApi.getInventoryCategories(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierInventorySubcategories = (categoryId: string, enabled: boolean = true) => {
  return useQuery<GetInventorySubcategoriesResponse, Error>({
    queryKey: ['supplier', 'inventory', 'subcategories', categoryId],
    queryFn: () => supplierApi.getInventorySubcategories(categoryId),
    enabled: enabled && !!categoryId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierInventoryBrands = (enabled: boolean = true) => {
  return useQuery<GetInventoryBrandsResponse, Error>({
    queryKey: ['supplier', 'inventory', 'brands'],
    queryFn: () => supplierApi.getInventoryBrands(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierInventoryBrandModels = (brandId: string, enabled: boolean = true) => {
  return useQuery<GetInventoryBrandModelsResponse, Error>({
    queryKey: ['supplier', 'inventory', 'brandModels', brandId],
    queryFn: () => supplierApi.getInventoryBrandModels(brandId),
    enabled: enabled && !!brandId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierInventoryProducts = (
  params?: { categoryId?: string; subcategoryId?: string; brandId?: string; brandModelId?: string },
  enabled: boolean = true
) => {
  return useQuery<GetInventoryProductsResponse, Error>({
    queryKey: ['supplier', 'inventory', 'products', params],
    queryFn: () => supplierApi.getInventoryProducts(params),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierAddInventoryPart = (
  options?: UseMutationOptions<any, Error, AddPartRequest>
) => {
  return useMutation({
    mutationFn: (data: AddPartRequest) => supplierApi.addInventoryPart(data),
    ...options,
  });
};

export const useSupplierMyParts = (
  params?: { search?: string; page?: number; limit?: number },
  enabled: boolean = true
) => {
  return useQuery<GetSupplierMyPartsResponse, Error>({
    queryKey: ['supplier', 'inventory', 'my-parts', params],
    queryFn: () => supplierApi.getMyParts(params),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useInfiniteSupplierMyParts = (
  params: { search?: string; limit?: number } = { limit: 10 },
  enabled: boolean = true
) => {
  const { token } = useAuthStore.getState();

  return useInfiniteQuery({
    queryKey: ['supplier', 'inventory', 'my-parts', 'infinite', params],
    queryFn: ({ pageParam = 1 }) => supplierApi.getMyParts({ ...params, page: pageParam as number }),
    getNextPageParam: (lastPage: any) => {
      const { page, totalPages } = lastPage?.pagination || {};
      if (page < totalPages) {
        return page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: enabled && !!token,
  });
};

export const useSupplierMyPartDetails = (supplierPartId: string, enabled: boolean = true) => {
  return useQuery<GetSupplierMyPartDetailsResponse, Error>({
    queryKey: ['supplier', 'inventory', 'my-parts', supplierPartId],
    queryFn: () => supplierApi.getMyPartDetails(supplierPartId),
    enabled: enabled && !!supplierPartId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierUpdateInventoryPart = (
  options?: UseMutationOptions<any, Error, { id: string; data: UpdatePartRequest }>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => supplierApi.updateInventoryPart(id, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['supplier', 'inventory'] });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierDeleteInventoryPart = (
  options?: UseMutationOptions<any, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => supplierApi.deleteInventoryPart(id),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['supplier', 'inventory'] });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierProfile = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<any, Error>({
    queryKey: ['supplier', 'profile'],
    queryFn: async () => {
      const response = await supplierApi.getProfile();
      return response;
    },
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useUpdateSupplierProfileDetails = (
  options?: UseMutationOptions<any, Error, any>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: any) => supplierApi.updateProfileDetails(data),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
        queryClient.setQueryData(['supplier', 'profile'], data);
      }
      queryClient.invalidateQueries({ queryKey: ['supplier', 'profile'] });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useUpdateSupplierProfilePhoto = (
  options?: UseMutationOptions<any, Error, FormData>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (formData: FormData) => supplierApi.updateProfilePhoto(formData),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
        queryClient.setQueryData(['supplier', 'profile'], data);
      }
      queryClient.invalidateQueries({ queryKey: ['supplier', 'profile'] });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useToggleSupplierOnlineStatus = (
  options?: UseMutationOptions<any, Error, { isOnline: boolean; availabilityStatus: string }>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: { isOnline: boolean; availabilityStatus: string }) => supplierApi.toggleOnlineStatus(data),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
        queryClient.setQueryData(['supplier', 'profile'], data);
      }
      queryClient.invalidateQueries({ queryKey: ['supplier', 'profile'] });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierProfileDocuments = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<any, Error>({
    queryKey: ['supplier', 'documents'],
    queryFn: () => supplierApi.getProfileDocuments(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useUploadSupplierDocuments = (
  options?: UseMutationOptions<any, Error, FormData>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (formData: FormData) => supplierApi.uploadProfileDocuments(formData),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
      }
      queryClient.invalidateQueries({ queryKey: ['supplier', 'profile'] });
      queryClient.invalidateQueries({ queryKey: ['supplier', 'documents'] });

      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSendSupplierFeedback = (
  options?: UseMutationOptions<any, Error, { message: string }>
) => {
  return useMutation({
    mutationFn: (data: { message: string }) => supplierApi.sendFeedback(data),
    ...options,
  });
};

export const useSupplierPartBookings = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetSupplierPartBookingRequestsResponse, Error>({
    queryKey: QUERY_KEYS.supplier.partBookings,
    queryFn: () => supplierApi.getPartBookings(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useSupplierPartBookingDetails = (partId: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetSupplierPartBookingRequestDetailsResponse, Error>({
    queryKey: [...QUERY_KEYS.supplier.partBookings, partId],
    queryFn: () => supplierApi.getPartBookingDetails(partId),
    enabled: enabled && !!token && !!partId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useAcceptSupplierPartBooking = (
  options?: UseMutationOptions<any, Error, string>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (partId: string) => supplierApi.acceptPartBooking(partId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.partBookings });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useRejectSupplierPartBooking = (
  options?: UseMutationOptions<any, Error, string>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (partId: string) => supplierApi.rejectPartBooking(partId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.partBookings });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useCancelSupplierPartBooking = (
  options?: UseMutationOptions<any, Error, { partId: string; reason: string }>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partId, reason }) => supplierApi.cancelPartBooking(partId, reason),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.partBookings });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useVerifySupplierPartBookingOtp = (
  options?: UseMutationOptions<any, Error, { partId: string; otp: string }>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ partId, otp }) => supplierApi.verifyOtpConfirmation(partId, otp),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.partBookings });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    onError: (error, variables, context) => {
      if (options?.onError) {
        (options.onError as any)(error, variables, context);
      }
    },
    ...options,
  });
};

export const useSupplierWalletBalance = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetSupplierWalletBalanceResponse, Error>({
    queryKey: QUERY_KEYS.supplier.walletBalance,
    queryFn: () => supplierApi.getWalletBalance(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useSupplierWalletTransactions = (
  params?: { page?: number; limit?: number },
  enabled: boolean = true
) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetSupplierWalletTransactionsResponse, Error>({
    queryKey: [...QUERY_KEYS.supplier.walletTransactions, params],
    queryFn: () => supplierApi.getWalletTransactions(params),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useInfiniteSupplierWalletTransactions = (limit: number = 10, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.supplier.walletTransactions, 'infinite', { limit }],
    queryFn: ({ pageParam = 1 }) => supplierApi.getWalletTransactions({ page: pageParam as number, limit }),
    getNextPageParam: (lastPage: any) => {
      const { page, totalPages } = lastPage?.pagination || {};
      if (page < totalPages) {
        return page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: enabled && !!token,
  });
};


import { homeCacheService } from '../services/homeCache';

export const useSupplierActiveBooking = (enabled: boolean = true) => {
  const { token, setActiveBooking } = useAuthStore.getState();
  const isOffline = useNetworkStore(state => state.isOffline);
  const cached = homeCacheService.getSupplierActiveBookingCache();

  const effectiveInitialData = isOffline ? undefined : (cached || undefined);

  return useQuery<any, Error>({
    queryKey: QUERY_KEYS.supplier.homeActiveBooking,
    queryFn: async () => {
      try {
        const response = await supplierApi.getHomeActiveBooking();
        let booking = null;
        if (response?.booking !== undefined && response?.booking !== null) {
          booking = response.booking;
        } else if (response?.result !== undefined && response?.result !== null) {
          booking = response.result;
        } else if (response?.ok && (response?.id || response?._id)) {
          booking = response;
        }
        setActiveBooking(booking);
        if (response) homeCacheService.setSupplierActiveBookingCache(response);
        return response;
      } catch (error) {
        setActiveBooking(null);
        throw error;
      }
    },
    initialData: effectiveInitialData,
    enabled: enabled && !!token && !isOffline,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useSupplierJobHistory = (status: string, limit: number = 10, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useInfiniteQuery<any, Error>({
    queryKey: ['supplier', 'jobHistory', status, limit],
    queryFn: ({ pageParam = 1 }) => supplierApi.getJobHistory({ status, page: pageParam as number, limit }),
    getNextPageParam: (lastPage) => {
      if (lastPage?.pagination?.hasNext) {
        return lastPage.pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: enabled && !!token,
  });
};

export const useSupplierJobHistoryDetail = (id: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['supplier', 'jobHistoryDetail', id],
    queryFn: () => supplierApi.getJobHistoryDetail(id),
    enabled: enabled && !!token && !!id,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useInfiniteSupplierPenalties = (
  params: { startDate?: string; endDate?: string; limit?: number } = { limit: 10 },
  enabled: boolean = true
) => {
  const { token } = useAuthStore.getState();

  return useInfiniteQuery({
    queryKey: ['supplier', 'penalties', 'infinite', params],
    queryFn: ({ pageParam = 1 }) => supplierApi.getPenalties({ limit: 10, ...params, page: pageParam as number }),
    getNextPageParam: (lastPage: any) => {
      const { page, totalPages } = lastPage?.pagination || {};
      if (page < totalPages) {
        return page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: enabled && !!token,
  });
};


export const useDeleteSupplierAccount = (
  options?: UseMutationOptions<any, Error, void>
) => {
  return useMutation({
    mutationFn: () => supplierApi.deleteAccount(),
    ...options,
  });
};

export const useSupplierDashboardSummary = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  const cached = homeCacheService.getSupplierDashboardSummaryCache();
  return useQuery<any, Error>({
    queryKey: ['supplier', 'dashboard', 'summary'],
    queryFn: async () => {
      const res = await supplierApi.getDashboardSummary();
      if (res) homeCacheService.setSupplierDashboardSummaryCache(res);
      return res;
    },
    initialData: cached || undefined,
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useSupplierTodayPartsOrders = (limit: number = 10, enabled: boolean = true) => {
  return useInfiniteQuery({
    queryKey: ['supplier', 'dashboard', 'today-parts-orders', limit],
    queryFn: ({ pageParam = 1 }) => supplierApi.getTodayPartsOrders({ page: pageParam as number, limit }),
    getNextPageParam: (lastPage: any) => {
      const pagination = lastPage?.pagination;
      if (!pagination) return undefined;
      const { currentPage, totalPages } = pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled,
  });
};

export const useSupplierTodayEarnings = (limit: number = 10, enabled: boolean = true) => {
  return useInfiniteQuery({
    queryKey: ['supplier', 'dashboard', 'today-earnings', limit],
    queryFn: ({ pageParam = 1 }) => supplierApi.getTodayEarnings({ page: pageParam as number, limit }),
    getNextPageParam: (lastPage: any) => {
      const pagination = lastPage?.pagination;
      if (!pagination) return undefined;
      const { currentPage, totalPages } = pagination;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled,
  });
};

export const useSupplierHomeAdvertisements = (placement?: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  const cached = homeCacheService.getSupplierHomeAdsCache();
  return useQuery<any, Error>({
    queryKey: ['supplier', 'home-advertisements', placement],
    queryFn: async () => {
      const res = await supplierApi.getHomeAdvertisements(placement ? { placement } : undefined);
      if (res) homeCacheService.setSupplierHomeAdsCache(res);
      return res;
    },
    initialData: cached || undefined,
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};


export const useSupplierFaqs = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: QUERY_KEYS.supplier.faqs,
    queryFn: () => supplierApi.getFaqs(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

