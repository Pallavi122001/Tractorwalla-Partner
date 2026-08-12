import { FAQItem } from './serviceEngineer.types';

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string;
}

export interface SupplierProfile {
  id: string;
  supplierId: string;
  name: string;
  shopName: string;
  email?: string;
  phone: string;
  role: 'supplier';
  phoneVerified: boolean;
  isActive: boolean;
  walletBalance: number;
  totalOrders: number;
  onboardingCompleted: boolean;
  onboardingStep: number;
  onboardingRejected: boolean;
  rejectionReason?: string;
  documentsVerified: boolean;
  suspended: boolean;
  applicationStatus: 'in_progress' | 'approved' | 'rejected' | 'pending' | 'pending_review';
  permanentAddress?: string;
  shopAddress?: string;
  hasGst: boolean;
  gstNumber?: string;
  documents: {
    idProofUrl?: string;
    shopLicenseUrl?: string;
    electricityBillUrl?: string;
  };
  brands: Brand[];
  location: {
    latitude: number | null;
    longitude: number | null;
    shopAddress?: string;
    locationUpdatedAt?: string | null;
  };
}

export interface SendSupplierOtpRequest {
  phone: string;
  countryCode: string;
  role: 'supplier';
}

export interface SendSupplierOtpResponse {
  ok: boolean;
  message: string;
  expiresInSeconds?: number;
  devOtp?: string;
}

export interface VerifySupplierOtpRequest {
  phone: string;
  countryCode: string;
  role: 'supplier';
  otp: string;
}

export interface VerifySupplierOtpResponse {
  ok: boolean;
  accessToken: string;
  refreshToken: string;
  supplier: SupplierProfile;
}

export interface SupplierOnboardingStep1Response {
  ok: boolean;
  supplier: SupplierProfile;
}

export interface GetSupplierBrandsResponse {
  ok: boolean;
  brands: Brand[];
}

export interface SupplierOnboardingStep2Request {
  brands: {
    brand?: string;
    customBrandName?: string;
  }[];
}

export interface SupplierOnboardingStep2Response {
  ok: boolean;
  supplier: SupplierProfile;
}

export interface SupplierOnboardingStep3Request {
  shopAddress: string;
  latitude: number;
  longitude: number;
}

export interface SupplierOnboardingStep3Response {
  ok: boolean;
  supplier: SupplierProfile;
}

export interface GetSupplierOnboardingStatusResponse {
  ok: boolean;
  onboardingStep: number;
  onboardingCompleted: boolean;
  applicationStatus: 'in_progress' | 'approved' | 'rejected' | 'pending' | 'pending_review';
  steps: {
    profileAndDocuments: {
      step: number;
      complete: boolean;
    };
    dealershipBrands: {
      step: number;
      complete: boolean;
    };
    shopLocation: {
      step: number;
      complete: boolean;
    };
  };
  nextStep: number;
  supplier: SupplierProfile;
}

export interface GetSupplierMeResponse {
  ok: boolean;
  supplier: SupplierProfile;
}

export interface InventoryCategory {
  _id: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetInventoryCategoriesResponse {
  ok: boolean;
  categories: InventoryCategory[];
}

export interface InventorySubcategory {
  _id: string;
  parentCategory: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetInventorySubcategoriesResponse {
  ok: boolean;
  subcategories: InventorySubcategory[];
}

export interface InventoryBrand {
  _id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetInventoryBrandsResponse {
  ok: boolean;
  brands: InventoryBrand[];
}

export interface InventoryBrandModel {
  _id: string;
  brandId: string;
  name: string;
  slug: string;
  tractorType: string;
  category: string;
  registrationNo?: string;
  yearOfManufacture?: number;
  yearOfPurchase?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetInventoryBrandModelsResponse {
  ok: boolean;
  brandModels: InventoryBrandModel[];
}

export interface InventoryProduct {
  _id: string;
  name: string;
  status: string;
  brand: {
    _id: string;
    name: string;
  };
  model: {
    _id: string;
    name: string;
  };
  productImage?: string;
  category: {
    _id: string;
    name: string;
  };
  subcategory: {
    _id: string;
    name: string;
  };
  price: number;
  mrp?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GetInventoryProductsResponse {
  ok: boolean;
  products: InventoryProduct[];
}

export interface AddPartRequest {
  productId: string;
  stockQuantity: number;
  stockAvailable: boolean;
}

export interface SupplierInventoryPart {
  _id: string;
  supplier: string;
  product: {
    _id: string;
    name: string;
    brand: {
      _id: string;
      name: string;
    };
    model: {
      _id: string;
      name: string;
    };
    productImage?: string;
    description?: string;
    category: {
      _id: string;
      name: string;
    };
    subcategory: {
      _id: string;
      name: string;
    };
    price: number;
    mrp?: number;
  };
  stockQuantity: number;
  stockAvailable: boolean;
  sellingPrice: number;
  commissionPercent: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetSupplierMyPartsResponse {
  ok: boolean;
  parts: SupplierInventoryPart[];
}

export interface GetSupplierMyPartDetailsResponse {
  ok: boolean;
  part: SupplierInventoryPart;
}

export interface UpdatePartRequest {
  stockQuantity: number;
  stockAvailable: boolean;
}

export interface PartBookingItem {
  productId?: string;
  name?: string;
  productName?: string;
  description?: string;
  productImage?: string;
  brand?: string;
  model?: string;
  quantity: number;
  price: number;
  mrp?: number;
  total: number;
}

export interface PartBookingRequest {
  requestId: string;
  partBookingReference: string;
  status: 'pending_supplier' | 'accepted' | 'rejected' | 'delivered' | string;
  createdAt: string;
  totalAmount: number;
  subtotal: number;
  gstAmount: number;
  customerName?: string;
  customerPhone?: string;
  customerProfilePhotoUrl?: string;
  brandLogoUrl?: string;
  bookingReference?: string;
  serviceTitle?: string;
  serviceLocationSummary?: string;
  vehicleName?: string;
  serviceEngineer: {
    id: string;
    name: string;
    profilePhotoUrl?: string;
  };
  items: PartBookingItem[];
  customerLocation?: {
    latitude?: number;
    longitude?: number;
    addressSummary?: string;
  };
  distanceKm?: number | null;
  supplierEarnings?: number;
  notes?: string;
}

export interface GetSupplierPartBookingRequestsResponse {
  ok: boolean;
  requests: PartBookingRequest[];
}

export interface GetSupplierPartBookingRequestDetailsResponse {
  ok: boolean;
  request: PartBookingRequest;
}

export interface SupplierWalletBalance {
  walletBalance: number;
  totalEarnings: number;
  totalOrders: number;
  totalRejectedAfterAccept: number;
  penaltyAmount: number;
}

export interface GetSupplierWalletBalanceResponse {
  ok: boolean;
  wallet: SupplierWalletBalance;
}

export interface SupplierTransaction {
  transactionMongoId: string;
  transactionId: string;
  type: 'credit' | 'penalty' | string;
  amount: number;
  grandTotal: number;
  description: string;
  partBookingReference?: string;
  date: string;
}

export interface GetSupplierWalletTransactionsResponse {
  ok: boolean;
  walletBalance: number;
  totalEarnings: number;
  pagination?: {
    currentPage?: number;
    totalPages?: number;
    totalTransactions?: number;
    limit?: number;
  };
  transactions: SupplierTransaction[];
}

export interface GetSupplierFaqsResponse {
  ok: boolean;
  targetAudience: string;
  faqs: FAQItem[];
}






