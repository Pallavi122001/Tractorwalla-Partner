export interface Bank {
  code: string;
  name: string;
}

export interface SearchBanksResponse {
  ok: boolean;
  banks: Bank[];
}

export interface AddBankAccountRequest {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  phoneNumber: string;
}

export interface AddUpiIdRequest {
  upiId: string;
  phoneNumber: string;
}

export interface SetDefaultPaymentRequest {
  type: 'bank' | 'upi';
  id: string;
}

export interface BankAccountDetails {
  _id: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  phoneNumber: string;
  isDefault?: boolean;
}

export interface UpiIdDetails {
  _id: string;
  upiId: string;
  phoneNumber: string;
  isDefault?: boolean;
}

export interface PaymentDetailsResponse {
  ok: boolean;
  bankAccounts?: BankAccountDetails[];
  upiIds?: UpiIdDetails[];
  defaultMethod?: {
    type: 'bank' | 'upi';
    id: string;
  };
}

export interface PayoutRequestPayload {
  amount: number;
  preferredMethod: 'bank' | 'upi';
}

export interface PayoutRequestItem {
  _id?: string;
  payoutId?: string;
  amount: number;
  preferredMethod: 'bank' | 'upi';
  status: 'pending' | 'approved' | 'rejected' | 'credit' | 'credited' | 'completed';
  transactionId?: string;
  createdAt?: string;
  requestedAt?: string;
  bankDetails?: {
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    phoneNumber?: string;
  };
  upiDetails?: {
    upiId?: string;
    phoneNumber?: string;
  } | null;
  adminRemarks?: string;
}

export interface GetPayoutRequestsResponse {
  ok: boolean;
  payouts: PayoutRequestItem[];
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
  };
}
