import api from './index';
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
  GetSupplierFaqsResponse,
} from '../../types/supplier.types';
import {
  SearchBanksResponse,
  AddBankAccountRequest,
  AddUpiIdRequest,
  SetDefaultPaymentRequest,
  PaymentDetailsResponse,
  PayoutRequestPayload,
  GetPayoutRequestsResponse
} from '../../types/wallet.types';

export const supplierApi = {
  sendOtp: (data: SendSupplierOtpRequest): Promise<SendSupplierOtpResponse> =>
    api.post<SendSupplierOtpResponse>('/api/v1/supplier/auth/send-otp', data) as any,

  verifyOtp: (data: VerifySupplierOtpRequest): Promise<VerifySupplierOtpResponse> =>
    api.post<VerifySupplierOtpResponse>('/api/v1/supplier/auth/verify-otp', data) as any,

  submitStep1: (formData: FormData): Promise<SupplierOnboardingStep1Response> =>
    api.post<SupplierOnboardingStep1Response>('/api/v1/supplier/onboarding/step1', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  getBrands: (): Promise<GetSupplierBrandsResponse> =>
    api.get<GetSupplierBrandsResponse>('/api/v1/supplier/onboarding/brands') as any,

  submitStep2: (data: SupplierOnboardingStep2Request): Promise<SupplierOnboardingStep2Response> =>
    api.post<SupplierOnboardingStep2Response>('/api/v1/supplier/onboarding/step2', data) as any,

  submitStep3: (data: SupplierOnboardingStep3Request): Promise<SupplierOnboardingStep3Response> =>
    api.post<SupplierOnboardingStep3Response>('/api/v1/supplier/onboarding/step3', data) as any,

  getOnboardingStatus: (): Promise<GetSupplierOnboardingStatusResponse> =>
    api.get<GetSupplierOnboardingStatusResponse>('/api/v1/supplier/onboarding/status') as any,

  getMe: (): Promise<GetSupplierMeResponse> =>
    api.get<GetSupplierMeResponse>('/api/v1/supplier/auth/me') as any,

  reportIssue: (formData: FormData): Promise<any> =>
    api.post('/api/v1/supplier/report-issues', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  getInventoryCategories: (): Promise<GetInventoryCategoriesResponse> =>
    api.get<GetInventoryCategoriesResponse>('/api/v1/supplier/inventory/categories') as any,

  getInventorySubcategories: (categoryId: string): Promise<GetInventorySubcategoriesResponse> =>
    api.get<GetInventorySubcategoriesResponse>(`/api/v1/supplier/inventory/subcategories/${categoryId}`) as any,

  getInventoryBrands: (): Promise<GetInventoryBrandsResponse> =>
    api.get<GetInventoryBrandsResponse>('/api/v1/supplier/inventory/brands') as any,

  getInventoryBrandModels: (brandId: string): Promise<GetInventoryBrandModelsResponse> =>
    api.get<GetInventoryBrandModelsResponse>(`/api/v1/supplier/inventory/brand-models/${brandId}`) as any,

  getInventoryProducts: (params?: { categoryId?: string; subcategoryId?: string; brandId?: string; brandModelId?: string }): Promise<GetInventoryProductsResponse> =>
    api.get<GetInventoryProductsResponse>('/api/v1/supplier/inventory/products', { params }) as any,

  addInventoryPart: (data: AddPartRequest): Promise<any> =>
    api.post('/api/v1/supplier/inventory/add-part', data) as any,

  getMyParts: (params?: { search?: string; page?: number; limit?: number }): Promise<GetSupplierMyPartsResponse> => {
    const cleanParams = params ? Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')) : {};
    const query = new URLSearchParams(cleanParams as any).toString();
    const url = query ? `/api/v1/supplier/inventory/my-parts?${query}` : '/api/v1/supplier/inventory/my-parts';
    return api.get<GetSupplierMyPartsResponse>(url) as any;
  },

  getMyPartDetails: (supplierPartId: string): Promise<GetSupplierMyPartDetailsResponse> =>
    api.get<GetSupplierMyPartDetailsResponse>(`/api/v1/supplier/inventory/my-parts/${supplierPartId}`) as any,

  updateInventoryPart: (supplierPartId: string, data: UpdatePartRequest): Promise<any> =>
    api.patch(`/api/v1/supplier/inventory/update-part/${supplierPartId}`, data) as any,

  deleteInventoryPart: (supplierPartId: string): Promise<any> =>
    api.delete(`/api/v1/supplier/inventory/delete-part/${supplierPartId}`) as any,

  getProfile: (): Promise<any> =>
    api.get('/api/v1/supplier/profile') as any,

  updateProfileDetails: (data: any): Promise<any> =>
    api.patch('/api/v1/supplier/profile', data) as any,

  deleteAccount: (): Promise<any> =>
    api.delete('/api/v1/supplier/profile/account') as any,

  updateProfilePhoto: (formData: FormData): Promise<any> =>
    api.post('/api/v1/supplier/profile/photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  toggleOnlineStatus: (data: { isOnline: boolean; availabilityStatus: string }): Promise<any> =>
    api.patch('/api/v1/supplier/profile/online', data) as any,

  getProfileDocuments: (): Promise<any> =>
    api.get('/api/v1/supplier/profile/documents') as any,

  uploadProfileDocuments: (formData: FormData): Promise<any> =>
    api.post('/api/v1/supplier/onboarding/step1', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  sendFeedback: (data: { message: string }): Promise<any> =>
    api.post('/api/v1/supplier/feedback', data) as any,

  getPartBookings: (): Promise<GetSupplierPartBookingRequestsResponse> =>
    api.get<GetSupplierPartBookingRequestsResponse>('/api/v1/supplier/part-booking/all-requests') as any,

  getPartBookingDetails: (partId: string): Promise<GetSupplierPartBookingRequestDetailsResponse> =>
    api.get<GetSupplierPartBookingRequestDetailsResponse>(`/api/v1/supplier/part-booking/single-requests/${partId}`) as any,

  acceptPartBooking: (partId: string): Promise<any> =>
    api.patch(`/api/v1/supplier/part-booking/accept-request/${partId}`, {}) as any,

  rejectPartBooking: (partId: string): Promise<any> =>
    api.patch(`/api/v1/supplier/part-booking/reject-request/${partId}`, {}) as any,

  cancelPartBooking: (partId: string, reason: string): Promise<any> =>
    api.patch(`/api/v1/supplier/part-booking/cancel-request/${partId}`, { reason }) as any,

  verifyOtpConfirmation: (partId: string, otp: string): Promise<any> =>
    api.patch(`/api/v1/supplier/part-booking/verify-otp-confirmation/${partId}`, { otp }) as any,

  getWalletBalance: (): Promise<GetSupplierWalletBalanceResponse> =>
    api.get<GetSupplierWalletBalanceResponse>('/api/v1/supplier/wallet/get-balance') as any,

  getWalletTransactions: (params?: { page?: number; limit?: number }): Promise<GetSupplierWalletTransactionsResponse> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/supplier/wallet/get-transactions?${query}` : '/api/v1/supplier/wallet/get-transactions';
    return api.get<GetSupplierWalletTransactionsResponse>(url) as any;
  },

  searchBanks: (query: string): Promise<SearchBanksResponse> =>
    api.get<SearchBanksResponse>(`/api/v1/supplier/wallet/search-banks?query=${encodeURIComponent(query)}`) as any,

  addBankAccount: (data: AddBankAccountRequest): Promise<any> =>
    api.post('/api/v1/supplier/wallet/bank-accounts', data) as any,

  addUpiId: (data: AddUpiIdRequest): Promise<any> =>
    api.post('/api/v1/supplier/wallet/upi-ids', data) as any,

  getPaymentDetails: (): Promise<PaymentDetailsResponse> =>
    api.get<PaymentDetailsResponse>('/api/v1/supplier/wallet/payment-details') as any,

  setDefaultPaymentMethod: (data: SetDefaultPaymentRequest): Promise<any> =>
    api.put('/api/v1/supplier/wallet/set-default', data) as any,

  requestPayout: (data: PayoutRequestPayload): Promise<any> =>
    api.post('/api/v1/supplier/wallet/payout-request', data) as any,

  getPayoutRequests: (params?: { status?: string; page?: number; limit?: number }): Promise<GetPayoutRequestsResponse> => {
    const cleanParams = params ? Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')) : {};
    const query = new URLSearchParams(cleanParams as any).toString();
    const url = query ? `/api/v1/supplier/wallet/my-payout-requests?${query}` : '/api/v1/supplier/wallet/my-payout-requests';
    return api.get<GetPayoutRequestsResponse>(url) as any;
  },

  getHomeActiveBooking: (): Promise<any> =>
    api.get('/api/v1/supplier/part-booking/my-active') as any,

  getJobHistory: (params?: { status?: string; page?: number; limit?: number }): Promise<any> => {
    // Filter out undefined or empty string values from params
    const cleanParams = params ? Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')) : {};
    const query = new URLSearchParams(cleanParams as any).toString();
    const url = query ? `/api/v1/supplier/part-booking/job-history?${query}` : '/api/v1/supplier/part-booking/job-history';
    return api.get(url) as any;
  },

  getJobHistoryDetail: (id: string): Promise<any> =>
    api.get(`/api/v1/supplier/part-booking/job-history/${id}`) as any,

  getPenalties: (params?: { startDate?: string; endDate?: string; page?: number; limit?: number }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/supplier/wallet/penalties?${query}` : '/api/v1/supplier/wallet/penalties';
    return api.get(url) as any;
  },

  getAnalyticsRevenue: (params?: { startDate?: string; endDate?: string }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/supplier/analytics/revenue?${query}` : '/api/v1/supplier/analytics/revenue';
    return api.get(url) as any;
  },

  getAnalyticsOrders: (params?: { startDate?: string; endDate?: string }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/supplier/analytics/orders?${query}` : '/api/v1/supplier/analytics/orders';
    return api.get(url) as any;
  },

  getDashboardSummary: (): Promise<any> =>
    api.get('/api/v1/supplier/dashboard/summary') as any,

  getTodayPartsOrders: (params?: { page?: number; limit?: number }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/supplier/dashboard/today-parts-orders?${query}` : '/api/v1/supplier/dashboard/today-parts-orders';
    return api.get(url) as any;
  },

  getTodayEarnings: (params?: { page?: number; limit?: number }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/supplier/dashboard/today-earnings?${query}` : '/api/v1/supplier/dashboard/today-earnings';
    return api.get(url) as any;
  },

  getHomeAdvertisements: (params?: { placement?: string }): Promise<any> => {
    const query = params && params.placement ? `?placement=${params.placement}` : '';
    return api.get(`/api/v1/supplier/home-advertisements${query}`) as any;
  },

  getFaqs: (): Promise<GetSupplierFaqsResponse> =>
    api.get<GetSupplierFaqsResponse>('/api/v1/supplier/faqs') as any,
};

