import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

// Default API URL - can be overridden via .env
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://adzone.space/api';

const TOKEN_KEY = 'auth_token';
const LANGUAGE_KEY = 'app_language';

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Add auth token
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }

    // Add language header
    try {
      const language = await SecureStore.getItemAsync(LANGUAGE_KEY);
      if (language) {
        config.headers['Accept-Language'] = language;
      }
    } catch (error) {
      console.error('Error getting language:', error);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear token and redirect to login
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      // The auth store will handle the redirect
    }

    return Promise.reject(error);
  }
);

// Token management
export const setAuthToken = async (token: string): Promise<void> => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const getAuthToken = async (): Promise<string | null> => {
  return SecureStore.getItemAsync(TOKEN_KEY);
};

export const removeAuthToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

// Language management
export const setLanguage = async (language: string): Promise<void> => {
  await SecureStore.setItemAsync(LANGUAGE_KEY, language);
};

export const getLanguage = async (): Promise<string | null> => {
  return SecureStore.getItemAsync(LANGUAGE_KEY);
};

export default apiClient;
