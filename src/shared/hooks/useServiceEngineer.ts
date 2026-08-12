import { useMutation, useQuery, useQueryClient, UseMutationOptions, useInfiniteQuery } from '@tanstack/react-query';
import { serviceEngineerApi } from '../services/api/serviceEngineer.api';
import { QUERY_KEYS } from '../constants/queryKeys';
import { useAuthStore } from '@store/useAuthStore';
import { useNetworkStore } from '@store/useNetworkStore';
import {
  SendEngineerOtpRequest,
  SendEngineerOtpResponse,
  VerifyEngineerOtpRequest,
  VerifyEngineerOtpResponse,
  UpdateEngineerProfileRequest,
  UpdateEngineerProfileResponse,
  UpdateEngineerLocationRequest,
  UpdateEngineerLocationResponse,
  GetEngineerMeResponse,
  GetEngineerOnboardingStatusResponse,
} from '../types/serviceEngineer.types';

// 5 minutes staleTime, 30 minutes gcTime as requested
const STALE_TIME = 1000 * 60 * 5;
const GC_TIME = 1000 * 60 * 30;

export const useSendEngineerOtp = (
  options?: UseMutationOptions<SendEngineerOtpResponse, Error, SendEngineerOtpRequest>
) => {
  return useMutation({
    mutationFn: (data: SendEngineerOtpRequest) => serviceEngineerApi.sendOtp(data),
    ...options,
  });
};

export const useVerifyEngineerOtp = (
  options?: UseMutationOptions<VerifyEngineerOtpResponse, Error, VerifyEngineerOtpRequest>
) => {
  const queryClient = useQueryClient();
  const { setTokens, setUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: VerifyEngineerOtpRequest) => serviceEngineerApi.verifyOtp(data),
    onSuccess: (data, variables, context) => {
      // Store tokens and user details in Zustand store
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.serviceEngineer);
      
      // Seed React Query cache
      queryClient.setQueryData(QUERY_KEYS.serviceEngineer.me, {
        ok: true,
        serviceEngineer: data.serviceEngineer,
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

export const useUpdateEngineerProfile = (
  options?: UseMutationOptions<UpdateEngineerProfileResponse, Error, UpdateEngineerProfileRequest>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: UpdateEngineerProfileRequest) => serviceEngineerApi.updateProfile(data),
    onSuccess: (data, variables, context) => {
      // Update Zustand client state
      updateUser(data.serviceEngineer);

      // Update React Query server state cache directly
      queryClient.setQueryData<GetEngineerMeResponse>(QUERY_KEYS.serviceEngineer.me, {
        ok: true,
        serviceEngineer: data.serviceEngineer,
      });

      // Invalidate onboarding status query
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.onboardingStatus });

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

export const useUploadEngineerDocuments = (
  options?: UseMutationOptions<UpdateEngineerProfileResponse, Error, FormData>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (formData: FormData) => serviceEngineerApi.uploadDocuments(formData),
    onSuccess: (data, variables, context) => {
      updateUser(data.serviceEngineer);
      
      queryClient.setQueryData<GetEngineerMeResponse>(QUERY_KEYS.serviceEngineer.me, {
        ok: true,
        serviceEngineer: data.serviceEngineer,
      });

      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.onboardingStatus });
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'documents'] });
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'profile'] });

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

export const useUpdateEngineerLocation = (
  options?: UseMutationOptions<UpdateEngineerLocationResponse, Error, UpdateEngineerLocationRequest>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: UpdateEngineerLocationRequest) => serviceEngineerApi.updateLocation(data),
    onSuccess: (data, variables, context) => {
      updateUser(data.serviceEngineer);

      queryClient.setQueryData<GetEngineerMeResponse>(QUERY_KEYS.serviceEngineer.me, {
        ok: true,
        serviceEngineer: data.serviceEngineer,
      });

      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.onboardingStatus });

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

export const useEngineerMe = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  
  return useQuery<GetEngineerMeResponse, Error>({
    queryKey: QUERY_KEYS.serviceEngineer.me,
    queryFn: () => serviceEngineerApi.getMe(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useServiceEngineerOnboardingStatus = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<GetEngineerOnboardingStatusResponse, Error>({
    queryKey: QUERY_KEYS.serviceEngineer.onboardingStatus,
    queryFn: () => serviceEngineerApi.getOnboardingStatus(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useEngineerProfile = (enabled: boolean = true) => {
  const { token, updateUser } = useAuthStore.getState();

  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'profile'],
    queryFn: async () => {
      const response = await serviceEngineerApi.getProfile();
      const profile = response?.profile || response?.result;
      if (response?.ok && profile) {
        updateUser(profile);
      }
      return response;
    },
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useUpdateEngineerProfileDetails = (
  options?: UseMutationOptions<any, Error, any>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: any) => serviceEngineerApi.updateProfileDetails(data),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
        queryClient.setQueryData(['serviceEngineer', 'profile'], data);
      }
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'profile'] });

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

export const useUpdateEngineerProfilePhoto = (
  options?: UseMutationOptions<any, Error, FormData>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (formData: FormData) => serviceEngineerApi.updateProfilePhoto(formData),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
        queryClient.setQueryData(['serviceEngineer', 'profile'], data);
      }
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'profile'] });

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

export const useToggleEngineerOnlineStatus = (
  options?: UseMutationOptions<any, Error, { isOnline: boolean; availabilityStatus: string }>
) => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore.getState();

  return useMutation({
    mutationFn: (data: { isOnline: boolean; availabilityStatus: string }) => serviceEngineerApi.toggleOnlineStatus(data),
    onSuccess: (data, variables, context) => {
      const profile = data?.profile || data?.result;
      if (profile) {
        updateUser(profile);
        queryClient.setQueryData(['serviceEngineer', 'profile'], data);
      }
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'profile'] });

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

export const useEngineerProfileDocuments = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'documents'],
    queryFn: () => serviceEngineerApi.getProfileDocuments(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useEngineerProfileRatings = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'ratings'],
    queryFn: () => serviceEngineerApi.getProfileRatings(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useReportEngineerIssue = (
  options?: UseMutationOptions<any, Error, FormData>
) => {
  return useMutation({
    mutationFn: (formData: FormData) => serviceEngineerApi.reportIssue(formData),
    ...options,
  });
};

export const useSendEngineerFeedback = (
  options?: UseMutationOptions<any, Error, { message: string }>
) => {
  return useMutation({
    mutationFn: (data: { message: string }) => serviceEngineerApi.sendFeedback(data),
    ...options,
  });
};

export const useEngineerOpenBookings = (page: number = 1, limit: number = 10, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'bookings', 'open', page, limit],
    queryFn: () => serviceEngineerApi.getOpenBookings(page, limit),

    enabled: enabled && !!token,
    staleTime: 0,
    gcTime: GC_TIME,
  });
};

export const useEngineerOpenBookingDetails = (bookingId: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'bookings', 'open', bookingId],
    queryFn: () => serviceEngineerApi.getOpenBookingDetails(bookingId),
    enabled: enabled && !!token && !!bookingId,
    staleTime: 0,
    gcTime: GC_TIME,
  });
};

export const useClaimBooking = (
  options?: UseMutationOptions<any, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => serviceEngineerApi.claimBooking(bookingId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer'] });
      queryClient.invalidateQueries({ queryKey: ['supplier'] });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useAcceptBooking = (
  options?: UseMutationOptions<any, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => serviceEngineerApi.acceptBooking(bookingId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer'] });
      queryClient.invalidateQueries({ queryKey: ['supplier'] });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useRejectBooking = (
  options?: UseMutationOptions<any, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => serviceEngineerApi.rejectBooking(bookingId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer'] });
      queryClient.invalidateQueries({ queryKey: ['supplier'] });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useStartTrip = (
  options?: UseMutationOptions<any, Error, string>
) => {
  return useMutation({
    mutationFn: (bookingId: string) => serviceEngineerApi.startTrip(bookingId),
    ...options,
  });
};

export const useTrackLocation = (
  options?: UseMutationOptions<any, Error, { bookingId: string; latitude: number; longitude: number }>
) => {
  return useMutation({
    mutationFn: ({ bookingId, latitude, longitude }) => serviceEngineerApi.trackLocation(bookingId, { latitude, longitude }),
    ...options,
  });
};

export const useMarkReached = (
  options?: UseMutationOptions<any, Error, { bookingId: string; otpArrival: string }>
) => {
  return useMutation({
    mutationFn: ({ bookingId, otpArrival }) => serviceEngineerApi.markReached(bookingId, { otpArrival }),
    ...options,
  });
};

export const useEngineerInventory = (
  params?: {
    categoryId?: string;
    subcategoryId?: string;
    brandId?: string;
    brandModelId?: string;
    search?: string;
    page?: number;
    limit?: number;
  },
  enabled: boolean = true
) => {
  return useQuery<any, Error>({
    queryKey: [QUERY_KEYS.serviceEngineer.inventory, params],
    queryFn: () => serviceEngineerApi.getInventory(params),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useInfiniteEngineerInventory = (
  params?: {
    categoryId?: string;
    subcategoryId?: string;
    brandId?: string;
    brandModelId?: string;
    search?: string;
    limit?: number;
  },
  enabled: boolean = true
) => {
  const { token } = useAuthStore.getState();

  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.serviceEngineer.inventory, 'infinite', params],
    queryFn: ({ pageParam = 1 }) => serviceEngineerApi.getInventory({ ...params, page: pageParam as number }),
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

export const useEngineerCategories = (enabled: boolean = true) => {
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'part-booking', 'categories'],
    queryFn: () => serviceEngineerApi.getCategories(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerSubcategories = (categoryId: string, enabled: boolean = true) => {
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'part-booking', 'subcategories', categoryId],
    queryFn: () => serviceEngineerApi.getSubcategories(categoryId),
    enabled: enabled && !!categoryId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerBrands = (enabled: boolean = true) => {
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'part-booking', 'brands'],
    queryFn: () => serviceEngineerApi.getBrands(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerBrandModels = (brandId: string, enabled: boolean = true) => {
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'part-booking', 'brand-models', brandId],
    queryFn: () => serviceEngineerApi.getBrandModels(brandId),
    enabled: enabled && !!brandId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerCart = (enabled: boolean = true) => {
  return useQuery<any, Error>({
    queryKey: QUERY_KEYS.serviceEngineer.cart,
    queryFn: () => serviceEngineerApi.getCart(),
    enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerAddToCart = (
  options?: UseMutationOptions<any, Error, { bookingId: string; productId: string; quantity: number }>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { bookingId: string; productId: string; quantity: number }) =>
      serviceEngineerApi.addToCart(data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.cart });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useEngineerUpdateCart = (
  options?: UseMutationOptions<any, Error, { productId: string; quantity: number; bookingId?: string }>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, quantity, bookingId }) =>
      serviceEngineerApi.updateCart(productId, { quantity, bookingId }),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.cart });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useEngineerRemoveFromCart = (
  options?: UseMutationOptions<any, Error, string | { productId: string; bookingId?: string }>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (param: string | { productId: string; bookingId?: string }) => {
      const pId = typeof param === 'string' ? param : param.productId;
      const bId = typeof param === 'string' ? undefined : param.bookingId;
      return serviceEngineerApi.removeFromCart(pId, bId);
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.cart });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useEngineerSubmitPartRequest = (
  options?: UseMutationOptions<any, Error, void>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      serviceEngineerApi.submitPartRequest(),
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData(QUERY_KEYS.serviceEngineer.cart, { ok: true, cart: { items: [] }, items: [] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.cart });
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'bookings'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.homeActiveBooking });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

import { homeCacheService } from '../services/homeCache';

export const useHomeActiveBooking = (enabled: boolean = true) => {
  const { token, setActiveBooking } = useAuthStore.getState();
  const isOffline = useNetworkStore(state => state.isOffline);
  const cached = homeCacheService.getHomeActiveBookingCache();

  const effectiveInitialData = isOffline ? undefined : (cached || undefined);

  return useQuery<any, Error>({
    queryKey: QUERY_KEYS.serviceEngineer.homeActiveBooking,
    queryFn: async () => {
      try {
        const response = await serviceEngineerApi.getHomeActiveBooking();
        let booking = null;
        if (response?.booking !== undefined && response?.booking !== null) {
          booking = response.booking;
        } else if (response?.result !== undefined && response?.result !== null) {
          booking = response.result;
        } else if (response?.ok && (response?.id || response?._id)) {
          booking = response;
        }
        setActiveBooking(booking);
        if (response) homeCacheService.setHomeActiveBookingCache(response);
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
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useUploadJobImages = (
  options?: UseMutationOptions<any, Error, { bookingId: string; formData: FormData }>
) => {
  return useMutation({
    mutationFn: ({ bookingId, formData }) => serviceEngineerApi.uploadJobImages(bookingId, formData),
    ...options,
  });
};

export const useEngineerJobImages = (bookingId: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'bookings', 'images', bookingId],
    queryFn: () => serviceEngineerApi.getJobImages(bookingId),
    enabled: enabled && !!token && !!bookingId,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useDeleteJobImages = (
  options?: UseMutationOptions<any, Error, { bookingId: string; imageIds: string[] }>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, imageIds }) => serviceEngineerApi.deleteJobImages(bookingId, imageIds),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'bookings', 'images', variables.bookingId] });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useRateCustomer = (
  options?: UseMutationOptions<any, Error, { bookingId: string; rating?: number; feedback?: string }>
) => {
  return useMutation({
    mutationFn: ({ bookingId, ...data }) => serviceEngineerApi.rateCustomer(bookingId, data),
    ...options,
  });
};

export const useCompleteJob = (
  options?: UseMutationOptions<any, Error, { bookingId: string; otpJobCompletion: string }>
) => {
  const queryClient = useQueryClient();
  const { setActiveBooking } = useAuthStore.getState();

  return useMutation({
    mutationFn: ({ bookingId, otpJobCompletion }) =>
      serviceEngineerApi.completeJob(bookingId, { otpJobCompletion }),
    onSuccess: (data, variables, context) => {
      setActiveBooking(null);
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'bookings'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.homeActiveBooking });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useEngineerBookingParts = (bookingId: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'bookings', 'parts', bookingId],
    queryFn: () => serviceEngineerApi.getBookingParts(bookingId),
    enabled: enabled && !!token && !!bookingId,
    staleTime: 0,
    gcTime: GC_TIME,
    retry: false, // Don't retry since parts are optional and 404 is expected if missing
  });
};

export const useRejectAfterAcceptBooking = (
  options?: UseMutationOptions<any, Error, { bookingId: string; reason: string }>
) => {
  const queryClient = useQueryClient();
  return useMutation({
    // Pass both bookingId and reason to the API
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason: string }) =>
      serviceEngineerApi.rejectAfterAcceptBooking(bookingId, reason),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['serviceEngineer', 'bookings'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.homeActiveBooking });
      if (options?.onSuccess) {
        (options.onSuccess as any)(data, variables, context);
      }
    },
    ...options,
  });
};

export const useEngineerWalletBalance = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: QUERY_KEYS.serviceEngineer.walletBalance,
    queryFn: () => serviceEngineerApi.getWalletBalance(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useEngineerWalletTransactions = (
  params?: { page?: number; limit?: number },
  enabled: boolean = true
) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: [...QUERY_KEYS.serviceEngineer.walletTransactions, params],
    queryFn: () => serviceEngineerApi.getWalletTransactions(params),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: 1,
    refetchOnReconnect: true,
  });
};

export const useInfiniteEngineerWalletTransactions = (limit: number = 10, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();

  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.serviceEngineer.walletTransactions, 'infinite', { limit }],
    queryFn: ({ pageParam = 1 }) => serviceEngineerApi.getWalletTransactions({ page: pageParam as number, limit }),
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

export const useEngineerJobHistory = (limit: number = 10, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useInfiniteQuery<any, Error>({
    queryKey: ['serviceEngineer', 'jobHistory', limit],
    queryFn: ({ pageParam = 1 }) => serviceEngineerApi.getJobHistory({ page: pageParam as number, limit }),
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

export const useEngineerJobHistoryDetail = (id: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'jobHistoryDetail', id],
    queryFn: () => serviceEngineerApi.getJobHistoryDetail(id),
    enabled: enabled && !!token && !!id,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useInfiniteEngineerPenalties = (
  params: { startDate?: string; endDate?: string; limit?: number } = { limit: 10 },
  enabled: boolean = true
) => {
  const { token } = useAuthStore.getState();

  return useInfiniteQuery({
    queryKey: ['serviceEngineer', 'penalties', 'infinite', params],
    queryFn: ({ pageParam = 1 }) => serviceEngineerApi.getPenalties({ limit: 10, ...params, page: pageParam as number }),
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


export const useDeleteEngineerAccount = (
  options?: UseMutationOptions<any, Error, void>
) => {
  return useMutation({
    mutationFn: () => serviceEngineerApi.deleteAccount(),
    ...options,
  });
};

export const useEngineerTodayDashboardSummary = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  const cached = homeCacheService.getTodayDashboardSummaryCache();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'dashboard', 'todaySummary'],
    queryFn: async () => {
      const res = await serviceEngineerApi.getTodayDashboardSummary();
      if (res) homeCacheService.setTodayDashboardSummaryCache(res);
      return res;
    },
    initialData: cached || undefined,
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerTodayCompletedJobs = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'dashboard', 'todayCompletedJobs'],
    queryFn: () => serviceEngineerApi.getTodayCompletedJobs(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerTodayEarningsSummary = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'dashboard', 'todayEarningsSummary'],
    queryFn: () => serviceEngineerApi.getTodayEarningsSummary(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

export const useEngineerHomeAdvertisements = (placement?: string, enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  const cached = homeCacheService.getEngineerHomeAdsCache();
  return useQuery<any, Error>({
    queryKey: ['serviceEngineer', 'home-advertisements', placement],
    queryFn: async () => {
      const res = await serviceEngineerApi.getHomeAdvertisements(placement ? { placement } : undefined);
      if (res) homeCacheService.setEngineerHomeAdsCache(res);
      return res;
    },
    initialData: cached || undefined,
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};


export const useServiceEngineerFaqs = (enabled: boolean = true) => {
  const { token } = useAuthStore.getState();
  return useQuery<any, Error>({
    queryKey: QUERY_KEYS.serviceEngineer.faqs,
    queryFn: () => serviceEngineerApi.getFaqs(),
    enabled: enabled && !!token,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
};

