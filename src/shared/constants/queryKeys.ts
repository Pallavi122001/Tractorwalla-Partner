export const QUERY_KEYS = {
  supplier: {
    brands: ['supplier', 'brands'] as const,
    onboardingStatus: ['supplier', 'onboardingStatus'] as const,
    me: ['supplier', 'me'] as const,
    partBookings: ['supplier', 'partBookings'] as const,
    walletBalance: ['supplier', 'walletBalance'] as const,
    walletTransactions: ['supplier', 'walletTransactions'] as const,
    homeActiveBooking: ['supplier', 'homeActiveBooking'] as const,
    faqs: ['supplier', 'faqs'] as const,
  },
  serviceEngineer: {
    me: ['serviceEngineer', 'me'] as const,
    onboardingStatus: ['serviceEngineer', 'onboardingStatus'] as const,
    inventory: ['serviceEngineer', 'inventory'] as const,
    cart: ['serviceEngineer', 'cart'] as const,
    homeActiveBooking: ['serviceEngineer', 'homeActiveBooking'] as const,
    walletBalance: ['serviceEngineer', 'walletBalance'] as const,
    walletTransactions: ['serviceEngineer', 'walletTransactions'] as const,
    faqs: ['serviceEngineer', 'faqs'] as const,
  },
  wallet: {
    paymentDetails: ['wallet', 'paymentDetails'] as const,
    banks: (query: string) => ['wallet', 'banks', query] as const,
    payoutRequests: (params: any) => ['wallet', 'payoutRequests', params] as const,
  }
};
