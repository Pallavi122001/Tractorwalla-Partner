import { mmkvStorage } from '@store/storage';

const KEYS = {
  ENGINEER_HOME_ADS: '@partner_cache_engineer_home_ads',
  SUPPLIER_HOME_ADS: '@partner_cache_supplier_home_ads',
  HOME_ACTIVE_BOOKING: '@partner_cache_home_active_booking',
  SUPPLIER_ACTIVE_BOOKING: '@partner_cache_supplier_active_booking',
  TODAY_DASHBOARD_SUMMARY: '@partner_cache_today_dashboard_summary',
  SUPPLIER_DASHBOARD_SUMMARY: '@partner_cache_supplier_dashboard_summary',
};

export const homeCacheService = {
  setEngineerHomeAdsCache: (data: any) => {
    try {
      if (data) mmkvStorage.setItem(KEYS.ENGINEER_HOME_ADS, JSON.stringify(data));
    } catch {}
  },
  getEngineerHomeAdsCache: (): any | null => {
    try {
      const raw = mmkvStorage.getItem(KEYS.ENGINEER_HOME_ADS);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setSupplierHomeAdsCache: (data: any) => {
    try {
      if (data) mmkvStorage.setItem(KEYS.SUPPLIER_HOME_ADS, JSON.stringify(data));
    } catch {}
  },
  getSupplierHomeAdsCache: (): any | null => {
    try {
      const raw = mmkvStorage.getItem(KEYS.SUPPLIER_HOME_ADS);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setHomeActiveBookingCache: (data: any) => {
    try {
      if (data) mmkvStorage.setItem(KEYS.HOME_ACTIVE_BOOKING, JSON.stringify(data));
    } catch {}
  },
  getHomeActiveBookingCache: (): any | null => {
    try {
      const raw = mmkvStorage.getItem(KEYS.HOME_ACTIVE_BOOKING);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setSupplierActiveBookingCache: (data: any) => {
    try {
      if (data) mmkvStorage.setItem(KEYS.SUPPLIER_ACTIVE_BOOKING, JSON.stringify(data));
    } catch {}
  },
  getSupplierActiveBookingCache: (): any | null => {
    try {
      const raw = mmkvStorage.getItem(KEYS.SUPPLIER_ACTIVE_BOOKING);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setTodayDashboardSummaryCache: (data: any) => {
    try {
      if (data) mmkvStorage.setItem(KEYS.TODAY_DASHBOARD_SUMMARY, JSON.stringify(data));
    } catch {}
  },
  getTodayDashboardSummaryCache: (): any | null => {
    try {
      const raw = mmkvStorage.getItem(KEYS.TODAY_DASHBOARD_SUMMARY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setSupplierDashboardSummaryCache: (data: any) => {
    try {
      if (data) mmkvStorage.setItem(KEYS.SUPPLIER_DASHBOARD_SUMMARY, JSON.stringify(data));
    } catch {}
  },
  getSupplierDashboardSummaryCache: (): any | null => {
    try {
      const raw = mmkvStorage.getItem(KEYS.SUPPLIER_DASHBOARD_SUMMARY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};
