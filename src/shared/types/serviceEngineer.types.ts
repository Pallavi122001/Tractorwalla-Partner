export interface ServiceEngineerProfile {
  id: string;
  serviceEngineerId: string;
  name: string;
  email?: string;
  profilePhotoUrl: string;
  isOnline: boolean;
  alternatePhone?: string;
  averageRating: number;
  totalReviews: number;
  phone: string;
  role: 'service_engineer';
  phoneVerified: boolean;
  isActive: boolean;
  suspended: boolean;
  permanentAddress?: string;
  city?: string;
  state?: string;
  yearsOfExperience: number;
  qualification?: string;
  specializations: string[];
  tractorBrands: string[];
  documents: {
    aadharCardUrl?: string;
    drivingLicenseUrl?: string;
    experienceCertificateUrl?: string;
    qualificationCertificateUrl?: string;
    documentsVerified: boolean;
  };
  location: {
    latitude: number | null;
    longitude: number | null;
    currentLocation?: string;
    locationUpdatedAt?: string | null;
  };
  onboardingStep: number;
  onboardingCompleted: boolean;
  onboardingRejected: boolean;
  rejectionReason?: string;
  applicationStatus: 'in_progress' | 'approved' | 'rejected' | 'pending' | 'pending_review';
  totalJobs: number;
  walletBalance: number;
}

export interface SendEngineerOtpRequest {
  phone: string;
  countryCode: string;
}

export interface SendEngineerOtpResponse {
  ok: boolean;
  message: string;
  expiresInSeconds?: number;
  devOtp?: string;
}

export interface VerifyEngineerOtpRequest {
  phone: string;
  countryCode: string;
  otp: string;
}

export interface VerifyEngineerOtpResponse {
  ok: boolean;
  accessToken: string;
  refreshToken: string;
  serviceEngineer: ServiceEngineerProfile;
}

export interface UpdateEngineerProfileRequest {
  name: string;
  email: string;
  permanentAddress: string;
  yearsOfExperience: number;
  qualification?: string;
  specializations: string[];
  tractorBrands: string[];
}

export interface UpdateEngineerProfileResponse {
  ok: boolean;
  serviceEngineer: ServiceEngineerProfile;
}

export interface UpdateEngineerLocationRequest {
  latitude: number;
  longitude: number;
  currentLocation: string;
}

export interface UpdateEngineerLocationResponse {
  ok: boolean;
  serviceEngineer: ServiceEngineerProfile;
}

export interface GetEngineerMeResponse {
  ok: boolean;
  serviceEngineer: ServiceEngineerProfile;
}

export interface GetEngineerOnboardingStatusResponse {
  ok: boolean;
  onboardingStep: number;
  onboardingCompleted: boolean;
  applicationStatus: 'in_progress' | 'approved' | 'rejected' | 'pending' | 'pending_review';
  steps: {
    profile: {
      step: number;
      complete: boolean;
    };
    documents: {
      step: number;
      complete: boolean;
    };
    location: {
      step: number;
      complete: boolean;
    };
  };
  nextStep: number;
  serviceEngineer: ServiceEngineerProfile;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  targetAudience: string;
  sortOrder: number;
}

export interface GetEngineerFaqsResponse {
  ok: boolean;
  targetAudience: string;
  faqs: FAQItem[];
}

