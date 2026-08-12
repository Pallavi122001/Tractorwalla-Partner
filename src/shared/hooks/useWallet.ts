import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supplierApi } from '../services/api/supplier.api';
import { serviceEngineerApi } from '../services/api/serviceEngineer.api';
import { QUERY_KEYS } from '../constants/queryKeys';
import { useAuthStore } from '@store/useAuthStore';
import {
  AddBankAccountRequest,
  AddUpiIdRequest,
  PaymentDetailsResponse,
  SearchBanksResponse,
  SetDefaultPaymentRequest,
  PayoutRequestPayload,
  GetPayoutRequestsResponse
} from '../types/wallet.types';

export const useWalletApi = () => {
  const { user } = useAuthStore();
  const isSupplier = user?.role === 'supplier';
  return isSupplier ? supplierApi : serviceEngineerApi;
};

export const usePaymentDetails = (enabled = true) => {
  const api = useWalletApi();
  const { token } = useAuthStore();
  return useQuery<PaymentDetailsResponse, Error>({
    queryKey: QUERY_KEYS.wallet.paymentDetails,
    queryFn: () => api.getPaymentDetails(),
    enabled: enabled && !!token,
  });
};

export const useSearchBanks = (query: string) => {
  const api = useWalletApi();
  const { token } = useAuthStore();
  return useQuery<SearchBanksResponse, Error>({
    queryKey: QUERY_KEYS.wallet.banks(query),
    queryFn: () => api.searchBanks(query),
    enabled: !!query && query.length >= 2 && !!token,
  });
};

export const useAddBankAccount = () => {
  const api = useWalletApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AddBankAccountRequest) => api.addBankAccount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wallet.paymentDetails });
    },
  });
};

export const useAddUpiId = () => {
  const api = useWalletApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AddUpiIdRequest) => api.addUpiId(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wallet.paymentDetails });
    },
  });
};

export const useSetDefaultPaymentMethod = () => {
  const api = useWalletApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SetDefaultPaymentRequest) => api.setDefaultPaymentMethod(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wallet.paymentDetails });
    },
  });
};

export const useRequestPayout = () => {
  const api = useWalletApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PayoutRequestPayload) => api.requestPayout(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wallet.payoutRequests({}) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier.walletBalance });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.serviceEngineer.walletBalance });
    },
  });
};

export const usePayoutRequests = (params: { status?: string; page?: number; limit?: number }) => {
  const api = useWalletApi();
  const { token } = useAuthStore();
  return useQuery<GetPayoutRequestsResponse, Error>({
    queryKey: QUERY_KEYS.wallet.payoutRequests(params),
    queryFn: () => api.getPayoutRequests(params),
    enabled: !!token,
  });
};
