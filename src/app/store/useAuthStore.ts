import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from './storage';
import { queryClient } from '../../shared/services/api/queryClient';

export interface Address {
  id: string;
  label: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface User {
  id?: string;
  _id?: string;
  phone: string;
  role: string;
  name?: string;
  email?: string;
  profileImage?: string;
  profilePhotoUrl?: string;
  onboardingCompleted?: boolean;
  onboardingStep?: number;
  applicationStatus?: string;
  shopName?: string;
  brands?: any[];
  tractorBrands?: string[];
  specializations?: string[];
  addresses?: Address[];
  tractors?: any[];
  address?: string;
  state?: string;
  pincode?: string;
  [key: string]: any;
}

export interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  activeBooking: any | null;
  setToken: (token: string | null) => void;
  setTokens: (accessToken: string | null, refreshToken: string | null) => void;
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  setActiveBooking: (booking: any | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      activeBooking: null,
      setToken: (token) => {
        set({ token });
        if (token) {
          try {
            const { syncFcmToken } = require('../../shared/utils/notificationService');
            syncFcmToken().catch(() => {});
          } catch (e) {
            console.log('Error syncing FCM token on setToken', e);
          }
        }
      },
      setTokens: (accessToken, refreshToken) => {
        set({ token: accessToken, refreshToken });
        if (accessToken) {
          try {
            const { syncFcmToken } = require('../../shared/utils/notificationService');
            syncFcmToken().catch(() => {});
          } catch (e) {
            console.log('Error syncing FCM token on setTokens', e);
          }
        }
      },
      setUser: (user) => {
        const normalizedUser = user ? { ...user, _id: user.id || user._id } : null;
        console.log('--- Store SetUser ---', normalizedUser);
        set({ user: normalizedUser });
      },
      updateUser: (updates) => set((state) => {
        if (!state.user) return { user: null };
        
        const newUpdates = { ...updates };
        if (updates.id && !updates._id) newUpdates._id = updates.id;
        
        // Preserve tractors if the update brings an empty or missing list but we already have data
        if (state.user.tractors && state.user.tractors.length > 0 && (!updates.tractors || updates.tractors.length === 0)) {
          delete newUpdates.tractors;
        }

        const newUser = { ...state.user, ...newUpdates };
        console.log('--- Store UpdateUser ---', { updates, result: newUser });
        return { user: newUser };
      }),
      setActiveBooking: (activeBooking) => set({ activeBooking }),
      logout: async () => {
        const currentToken = useAuthStore.getState().token;
        const currentRole = useAuthStore.getState().user?.role;
        if (currentToken) {
          try {
            const { deleteFcmToken } = require('../../shared/utils/notificationService');
            await deleteFcmToken(currentToken, currentRole);
          } catch (e) {
            // ignore
          }
        }
        try {
          queryClient.clear();
        } catch (e) {
          // ignore
        }
        set({ token: null, refreshToken: null, user: null, activeBooking: null });
        try {
          const { resetToLogin } = require('../navigation/NavigationService');
          resetToLogin();
        } catch (e) {
          // ignore
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
