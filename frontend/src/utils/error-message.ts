import axios from 'axios';

interface ApiErrorResponse {
  message?: unknown;
  error?: {
    message?: unknown;
  } | null;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  const message = error.response?.data?.error?.message ?? error.response?.data?.message;
  return typeof message === 'string' && message.trim() ? message : fallback;
}
