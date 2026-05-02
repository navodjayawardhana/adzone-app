import { create } from 'zustand';
import { authApi, setAuthToken, removeAuthToken, getAuthToken } from '@/services/api';
import type { User, LoginRequest, RegisterRequest, SocialLoginRequest } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  login: (data: LoginRequest) => Promise<boolean>;
  register: (data: RegisterRequest) => Promise<{ success: boolean; requiresOtp: boolean }>;
  verifyOtp: (phone: string, otp: string) => Promise<boolean>;
  socialLogin: (data: SocialLoginRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  sendPasswordResetCode: (phone: string) => Promise<boolean>;
  verifyPasswordResetOtp: (phone: string, otp: string) => Promise<string | null>;
  resetPassword: (
    phone: string,
    resetToken: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<boolean>;
  setUser: (user: User | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    try {
      const token = await getAuthToken();
      if (token) {
        const response = await authApi.getUser();
        if (response.status && response.data) {
          set({
            user: response.data,
            isAuthenticated: true,
            isInitialized: true,
          });
          return;
        }
      }
      set({ isInitialized: true });
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      await removeAuthToken();
      set({ isInitialized: true });
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(data);
      if (response.status && response.data) {
        await setAuthToken(response.data.token);
        set({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      }
      set({ error: response.message, isLoading: false });
      return false;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Login failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.register(data);
      if (response.status) {
        // Send OTP after successful registration
        await authApi.sendVerificationCode(data.phone);
        set({ isLoading: false });
        return { success: true, requiresOtp: true };
      }
      set({ error: response.message, isLoading: false });
      return { success: false, requiresOtp: false };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Registration failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return { success: false, requiresOtp: false };
    }
  },

  verifyOtp: async (phone, otp) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.verifyOtp({ phone, otp });
      if (response.status && response.data) {
        await setAuthToken(response.data.token);
        set({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      }
      set({ error: response.message, isLoading: false });
      return false;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'OTP verification failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  socialLogin: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.socialLogin(data);
      if (response.status && response.data) {
        await setAuthToken(response.data.token);
        set({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
        });
        return true;
      }
      set({ error: response.message, isLoading: false });
      return false;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Social login failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await removeAuthToken();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  sendPasswordResetCode: async (phone) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.sendPasswordResetCode(phone);
      set({ isLoading: false });
      return response.status;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to send reset code. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  verifyPasswordResetOtp: async (phone, otp) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.verifyPasswordResetOtp({ phone, otp });
      set({ isLoading: false });
      if (response.status && response.data) {
        return response.data.reset_token;
      }
      set({ error: response.message });
      return null;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'OTP verification failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return null;
    }
  },

  resetPassword: async (phone, resetToken, password, passwordConfirmation) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.resetPassword({
        phone,
        reset_token: resetToken,
        password,
        password_confirmation: passwordConfirmation,
      });
      set({ isLoading: false });
      return response.status;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Password reset failed. Please try again.';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useAuthStore;
