import axios from 'axios';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const TOKEN_STORAGE_KEY = 'smart_expense_auth_token';
export const DEVICE_UUID_STORAGE_KEY = 'smart_expense_device_uuid';
export const LOCALE_STORAGE_KEY = 'smart_expense_locale';

/**
 * Tự động phát hiện địa chỉ IP / Hostname của Backend Laravel 12:
 * - Trên Trình duyệt Web: Dùng http://localhost:8000/api/v1 (hoặc hostname hiện tại).
 * - Trên Điện thoại thật (Expo Go): Tự động lấy IP LAN Wi-Fi của máy tính từ Constants.expoConfig.hostUri (ví dụ 10.190.0.244:8000).
 * - Trên Máy ảo Android Emulator: Dùng http://10.0.2.2:8000/api/v1.
 */
function resolveApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  if (Platform.OS === 'web') {
    const host =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'localhost';
    return `http://${host}:8000/api/v1`;
  }

  // Tự động lấy địa chỉ IP LAN của máy tính đang chạy Metro Bundler (ví dụ: 10.190.0.244:8081 -> 10.190.0.244:8000)
  const debuggerHost =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
    (Constants as any).manifest?.debuggerHost;

  if (debuggerHost) {
    const lanIp = debuggerHost.split(':')[0];
    if (lanIp && lanIp !== 'localhost' && lanIp !== '127.0.0.1') {
      return `http://${lanIp}:8000/api/v1`;
    }
  }

  return Platform.OS === 'android'
    ? 'http://10.0.2.2:8000/api/v1'
    : 'http://localhost:8000/api/v1';
}

export const API_BASE_URL = resolveApiBaseUrl();

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

let currentLocale: 'vi' | 'en' = 'vi';
let memoryToken: string | null = null;
type AuthFailureHandler = (info: { status: number; code?: string; message?: string }) => void;
let authFailureHandler: AuthFailureHandler | null = null;

export function setApiClientLocale(locale: 'vi' | 'en') {
  currentLocale = locale;
}

export function setApiClientToken(token: string | null) {
  memoryToken = token;
}

export function setApiAuthFailureHandler(handler: AuthFailureHandler | null) {
  authFailureHandler = handler;
}

apiClient.interceptors.request.use(async (config) => {
  let token = memoryToken;
  if (!token && Platform.OS !== 'web') {
    try {
      token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
    } catch {
      token = null;
    }
  } else if (!token && Platform.OS === 'web') {
    try {
      token = localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      token = null;
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  config.headers['X-Locale'] = currentLocale;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const data = error?.response?.data;
    const url: string = error?.config?.url || '';
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/reset-password');

    if (
      !isAuthEndpoint &&
      authFailureHandler &&
      (status === 401 || (status === 403 && data?.code === 'ACCOUNT_LOCKED'))
    ) {
      authFailureHandler({
        status,
        code: data?.code,
        message: data?.message,
      });
    }

    return Promise.reject(error);
  }
);

/**
 * Helper trích xuất thông báo lỗi rõ ràng từ phản hồi JSON của Laravel 12.
 */
export function extractApiError(error: any): string {
  if (error?.response?.data) {
    const data = error.response.data;
    if (data.errors && typeof data.errors === 'object') {
      const firstKey = Object.keys(data.errors)[0];
      if (firstKey && Array.isArray(data.errors[firstKey]) && data.errors[firstKey][0]) {
        return data.errors[firstKey][0];
      }
    }
    if (data.message) {
      return data.message;
    }
  }
  if (error?.message === 'Network Error') {
    return currentLocale === 'en'
      ? `Cannot connect to Backend API (${API_BASE_URL}). Please make sure Laravel server is running.`
      : `Không kết nối được Backend API (${API_BASE_URL}). Hãy đảm bảo server Laravel đang chạy.`;
  }
  return error?.message || 'Đã xảy ra lỗi không xác định.';
}
