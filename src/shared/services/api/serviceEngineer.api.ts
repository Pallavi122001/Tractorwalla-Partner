import api from './index';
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
  GetEngineerFaqsResponse,
} from '../../types/serviceEngineer.types';
import {
  SearchBanksResponse,
  AddBankAccountRequest,
  AddUpiIdRequest,
  SetDefaultPaymentRequest,
  PaymentDetailsResponse,
  PayoutRequestPayload,
  GetPayoutRequestsResponse
} from '../../types/wallet.types';

export const serviceEngineerApi = {
  sendOtp: (data: SendEngineerOtpRequest): Promise<SendEngineerOtpResponse> =>
    api.post<SendEngineerOtpResponse>('/api/v1/service-engineer/auth/send-otp', data) as any,

  verifyOtp: (data: VerifyEngineerOtpRequest): Promise<VerifyEngineerOtpResponse> =>
    api.post<VerifyEngineerOtpResponse>('/api/v1/service-engineer/auth/verify-otp', data) as any,

  updateProfile: (data: UpdateEngineerProfileRequest): Promise<UpdateEngineerProfileResponse> =>
    api.post<UpdateEngineerProfileResponse>('/api/v1/service-engineer/onboarding/profile', data) as any,

  uploadDocuments: (formData: FormData): Promise<UpdateEngineerProfileResponse> =>
    api.post<UpdateEngineerProfileResponse>('/api/v1/service-engineer/onboarding/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  updateLocation: (data: UpdateEngineerLocationRequest): Promise<UpdateEngineerLocationResponse> =>
    api.post<UpdateEngineerLocationResponse>('/api/v1/service-engineer/onboarding/location', data) as any,

  getMe: (): Promise<GetEngineerMeResponse> =>
    api.get<GetEngineerMeResponse>('/api/v1/service-engineer/auth/me') as any,

  getOnboardingStatus: (): Promise<GetEngineerOnboardingStatusResponse> =>
    api.get<GetEngineerOnboardingStatusResponse>('/api/v1/service-engineer/onboarding/status') as any,

  getProfile: (): Promise<any> =>
    api.get('/api/v1/service-engineer/profile') as any,

  updateProfileDetails: (data: any): Promise<any> =>
    api.patch('/api/v1/service-engineer/profile', data) as any,

  deleteAccount: (): Promise<any> =>
    api.delete('/api/v1/service-engineer/profile/account') as any,

  updateProfilePhoto: (formData: FormData): Promise<any> =>
    api.post('/api/v1/service-engineer/profile/photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  toggleOnlineStatus: (data: { isOnline: boolean; availabilityStatus: string }): Promise<any> =>
    api.patch('/api/v1/service-engineer/profile/online', data) as any,

  getProfileDocuments: (): Promise<any> =>
    api.get('/api/v1/service-engineer/profile/documents') as any,

  getProfileRatings: (): Promise<any> =>
    api.get('/api/v1/service-engineer/profile/ratings') as any,

  reportIssue: (formData: FormData): Promise<any> =>
    api.post('/api/v1/service-engineer/report-issues', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  sendFeedback: (data: { message: string }): Promise<any> =>
    api.post('/api/v1/service-engineer/feedback', data) as any,

  getOpenBookings: (page: number = 1, limit: number = 20): Promise<any> =>
    api.get(`/api/v1/service-engineer/bookings/open?page=${page}&limit=${limit}`) as any,

  getOpenBookingDetails: (bookingId: string): Promise<any> =>
    api.get(`/api/v1/service-engineer/bookings/open/${bookingId}`) as any,

  claimBooking: (bookingId: string): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/open/${bookingId}/claim-review`, {}) as any,

  acceptBooking: (bookingId: string): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/open/${bookingId}/submit-accept`, {}) as any,

  rejectBooking: (bookingId: string): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/open/${bookingId}/reject`, {}) as any,

  startTrip: (bookingId: string): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/${bookingId}/start-trip`, {}) as any,

  trackLocation: (bookingId: string, data: { latitude: number; longitude: number }): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/${bookingId}/tracking-location`, data) as any,

  markReached: (bookingId: string, data: { otpArrival: string }): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/${bookingId}/mark-reached`, data) as any,

  getInventory: (params?: {
    categoryId?: string;
    subcategoryId?: string;
    brandId?: string;
    brandModelId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<any> => {
    let query = '';
    if (params) {
      const parts = [];
      if (params.categoryId) parts.push(`categoryId=${params.categoryId}`);
      if (params.subcategoryId) parts.push(`subcategoryId=${params.subcategoryId}`);
      if (params.brandId) parts.push(`brandId=${params.brandId}`);
      if (params.brandModelId) parts.push(`brandModelId=${params.brandModelId}`);
      if (params.search) parts.push(`search=${encodeURIComponent(params.search)}`);
      if (params.page) parts.push(`page=${params.page}`);
      if (params.limit) parts.push(`limit=${params.limit}`);
      if (parts.length > 0) {
        query = '?' + parts.join('&');
      }
    }
    return api.get(`/api/v1/service-engineer/part-booking/get-inventory${query}`) as any;
  },

  getCategories: (): Promise<any> =>
    api.get('/api/v1/service-engineer/part-booking/categories') as any,

  getSubcategories: (categoryId: string): Promise<any> =>
    api.get(`/api/v1/service-engineer/part-booking/subcategories/${categoryId}`) as any,

  getBrands: (): Promise<any> =>
    api.get('/api/v1/service-engineer/part-booking/brands') as any,

  getBrandModels: (brandId: string): Promise<any> =>
    api.get(`/api/v1/service-engineer/part-booking/brand-models/${brandId}`) as any,

  addToCart: (data: { bookingId: string; productId: string; quantity: number }): Promise<any> =>
    api.post('/api/v1/service-engineer/part-booking/add-to-cart', data) as any,

  getCart: (): Promise<any> =>
    api.get('/api/v1/service-engineer/part-booking/get-cart') as any,

  updateCart: (productId: string, data: { quantity: number; bookingId?: string }): Promise<any> =>
    api.post(`/api/v1/service-engineer/part-booking/update-cart/${productId}`, data) as any,

  removeFromCart: async (productId: string, bookingId?: string): Promise<any> => {
    try {
      return await api.delete(`/api/v1/service-engineer/part-booking/remove-from-cart/${productId}${bookingId ? `?bookingId=${bookingId}` : ''}`);
    } catch {
      return await api.post(`/api/v1/service-engineer/part-booking/remove-from-cart/${productId}`, { bookingId }) as any;
    }
  },

  submitPartRequest: (): Promise<any> =>
    api.post('/api/v1/service-engineer/part-booking/submit-part-request', {}) as any,
  // Cancel a part booking with reason (mirrors supplier API)
  cancelPartBooking: (partId: string, reason: string): Promise<any> =>
    api.patch(`/api/v1/service-engineer/part-booking/cancel-request/${partId}`, { reason }) as any,

  uploadJobImages: (bookingId: string, formData: FormData): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/upload-images/${bookingId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }) as any,

  getJobImages: (bookingId: string): Promise<any> =>
    api.get(`/api/v1/service-engineer/bookings/get-images/${bookingId}`) as any,

  deleteJobImages: (bookingId: string, imageIds: string[]): Promise<any> =>
    api.delete(`/api/v1/service-engineer/bookings/delete-images/${bookingId}`, { data: { imageIds } }) as any,

  rateCustomer: (bookingId: string, data: { rating?: number; feedback?: string }): Promise<any> =>
    api.post(`/api/v1/service-engineer/bookings/rate-customer/${bookingId}`, data) as any,

  completeJob: (bookingId: string, data: { otpJobCompletion: string }): Promise<any> =>
    api.put(`/api/v1/service-engineer/bookings/complete-job/${bookingId}`, data) as any,

  getHomeActiveBooking: (): Promise<any> =>
    api.get('/api/v1/service-engineer/bookings/home-active-booking') as any,

  getBookingParts: (bookingId: string): Promise<any> =>
    api.get(`/api/v1/service-engineer/bookings/get-parts/${bookingId}`) as any,

  // Reject after accept with a reason payload
  rejectAfterAcceptBooking: (bookingId: string, reason: string): Promise<any> =>
    api.put(`/api/v1/service-engineer/bookings/reject-after-accept/${bookingId}`, { reason }) as any,

  getWalletBalance: (): Promise<any> =>
    api.get('/api/v1/service-engineer/wallet/get-balance') as any,

  getWalletTransactions: (params?: { page?: number; limit?: number }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/service-engineer/wallet/get-transactions?${query}` : '/api/v1/service-engineer/wallet/get-transactions';
    return api.get(url) as any;
  },

  searchBanks: (query: string): Promise<SearchBanksResponse> =>
    api.get<SearchBanksResponse>(`/api/v1/service-engineer/wallet/search-banks?query=${encodeURIComponent(query)}`) as any,

  addBankAccount: (data: AddBankAccountRequest): Promise<any> =>
    api.post('/api/v1/service-engineer/wallet/bank-accounts', data) as any,

  addUpiId: (data: AddUpiIdRequest): Promise<any> =>
    api.post('/api/v1/service-engineer/wallet/upi-ids', data) as any,

  getPaymentDetails: (): Promise<PaymentDetailsResponse> =>
    api.get<PaymentDetailsResponse>('/api/v1/service-engineer/wallet/payment-details') as any,

  setDefaultPaymentMethod: (data: SetDefaultPaymentRequest): Promise<any> =>
    api.put('/api/v1/service-engineer/wallet/set-default', data) as any,

  requestPayout: (data: PayoutRequestPayload): Promise<any> =>
    api.post('/api/v1/service-engineer/wallet/payout-request', data) as any,

  getPayoutRequests: (params?: { status?: string; page?: number; limit?: number }): Promise<GetPayoutRequestsResponse> => {
    const cleanParams = params ? Object.fromEntries(Object.entries(params).filter(([_, v]) => v !== undefined && v !== '')) : {};
    const query = new URLSearchParams(cleanParams as any).toString();
    const url = query ? `/api/v1/service-engineer/wallet/my-payout-requests?${query}` : '/api/v1/service-engineer/wallet/my-payout-requests';
    return api.get<GetPayoutRequestsResponse>(url) as any;
  },

  getJobHistory: (params?: { page?: number; limit?: number }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/service-engineer/bookings/history?${query}` : '/api/v1/service-engineer/bookings/history';
    return api.get(url) as any;
  },

  getJobHistoryDetail: (id: string): Promise<any> =>
    api.get(`/api/v1/service-engineer/bookings/history-detail/${id}`) as any,

  getPenalties: (params?: { startDate?: string; endDate?: string; page?: number; limit?: number }): Promise<any> => {
    const query = params ? new URLSearchParams(params as any).toString() : '';
    const url = query ? `/api/v1/service-engineer/wallet/penalties?${query}` : '/api/v1/service-engineer/wallet/penalties';
    return api.get(url) as any;
  },

  getTodayDashboardSummary: (): Promise<any> =>
    api.get('/api/v1/service-engineer/dashboard/today-dashboard-summary') as any,

  getTodayCompletedJobs: (): Promise<any> =>
    api.get('/api/v1/service-engineer/dashboard/today-completed-jobs') as any,

  getTodayEarningsSummary: (): Promise<any> =>
    api.get('/api/v1/service-engineer/dashboard/today-earnings-summary') as any,

  getHomeAdvertisements: (params?: { placement?: string }): Promise<any> => {
    const query = params && params.placement ? `?placement=${params.placement}` : '';
    return api.get(`/api/v1/service-engineer/home-advertisements${query}`) as any;
  },

  getFaqs: (): Promise<GetEngineerFaqsResponse> =>
    api.get<GetEngineerFaqsResponse>('/api/v1/service-engineer/faqs') as any,
};
