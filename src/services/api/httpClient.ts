import axios, { type AxiosError, type AxiosInstance } from 'axios';
import { APP_CONFIG } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import type { ApiError } from '@/types/dto';

type AuthFailureHandler = (status: 401 | 403, message: string) => void;

let authFailureHandler: AuthFailureHandler | null = null;

export function registerAuthFailureHandler(handler: AuthFailureHandler) {
  authFailureHandler = handler;
}

export function normalizeAxiosError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      message?: string;
      code?: string;
      errors?: Record<string, string>;
      timestamp?: string;
    }>;

    const status = axiosErr.response?.status ?? 0;
    const data = axiosErr.response?.data;

    if (status === 0) {
      return {
        status: 0,
        code: 'NETWORK_ERROR',
        message:
          'Unable to reach the LYRA backend server. Check server availability and CORS configuration.',
      };
    }

    return {
      status,
      code: data?.code || `HTTP_${status}`,
      message:
        data?.message ||
        (status === 401
          ? 'Your session has expired or credentials are invalid.'
          : status === 403
            ? 'You do not have permission to perform this action.'
            : axiosErr.message || 'An unexpected server error occurred.'),
      details: data?.errors,
      timestamp: data?.timestamp,
    };
  }

  return {
    status: 500,
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
  };
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: APP_CONFIG.requestTimeoutMs,
  withCredentials: true, // Supports secure HttpOnly cookie sessions if backend uses them
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeAxiosError(error);
    if (normalized.status === 401 || normalized.status === 403) {
      authFailureHandler?.(normalized.status, normalized.message);
    }
    return Promise.reject(normalized);
  }
);
