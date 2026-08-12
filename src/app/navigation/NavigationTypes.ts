import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  // Auth & Onboarding
  Loading: undefined;
  Login: undefined;
  OtpVerification: { mobileNumber: string, role?: string };
  BasicProfile: { role: string };
  DocumentVerification: { role: string };
  BrandSelection: { role: string };
  ServiceLocation: { role: string };
  PendingApproval: { role: string };


  // Main
  Main: NavigatorScreenParams<MainTabParamList>;
  ChooseLanguage: undefined;
  SendFeedback: undefined;
  ReportIssue: undefined;
  About: undefined;
  AboutTractorWalla: undefined;
  JoinTeam: undefined;
  UpdateProfile: undefined;
  Documents: undefined;
  Penalties: undefined;
  RatingReviews: undefined;
  NotificationScreen: undefined;
  Wallet: undefined;
  ViewStatement: undefined;
  WithdrawMoney: undefined;
  PayoutStatus: undefined;
  WithdrawalMethods: { type: 'UPI' | 'BANK' };
  WithdrawalSuccess: { amount: number, transactionId: string | null, payoutId?: string | null, method: string, date: string };
  Inventory: undefined;
  JobHistory: undefined;
  JobHistoryDetail: { jobId?: string };
  OrderHistory: undefined;
  OrderHistoryDetail: { jobId?: string };
  ReportsAnalytics: undefined;
  FAQ: undefined;

  // Job Flow
  JobRequest: undefined;
  JobTracking: undefined;
  HelpCenter: undefined;
  DenialPenalty: { reason?: string };
  PartsRequirement: undefined;
  InventoryStore: undefined;
  InventoryCart: { cart: any, mockParts: any };
  CancelOrderConfirmation: { reason?: string };
  JobCompletion: undefined;
  JobVerification: undefined;
  AddPart: { item?: any };

  // Supplier Order Flow
  SupplierOrderDetails: { orderId?: string };
  SupplierOrderTracking: { orderId?: string };
  SupplierOrderOTP: { orderId?: string };
  SupplierTodayOrders: undefined;
  SupplierTodayEarnings: undefined;
  ServiceEngineerJobs: undefined;
  SupplierJobs: undefined;
  TodayJobs: undefined;
  TodayEarnings: undefined;
};

export type AuthStackParamList = {
  Loading: undefined;
  Login: undefined;
  OtpVerification: { mobileNumber: string, role?: string };
};


export type MainTabParamList = {
  Home: undefined;
  Wallet: undefined;
  Inventory: undefined;
  Profile: undefined;
};
