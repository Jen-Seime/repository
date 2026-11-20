function normalizeBaseUrl(raw: string | undefined, fallback: string): string {
  const cleaned = raw?.trim().replace(/\/:(\d+)/, ':$1').replace(/\/+$/, '');
  return cleaned || fallback;
}

export const API_BASE_URL = normalizeBaseUrl(
  import.meta.env.VITE_API_BASE_URL as string | undefined,
  'http://172.31.155.194:8000/api'
);

export const STORAGE_BASE_URL = normalizeBaseUrl(
  import.meta.env.VITE_STORAGE_BASE_URL as string | undefined,
  API_BASE_URL.replace(/\/api$/, '') + '/storage'
);

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
}

export interface RequestConfig {
  params?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
}

function buildUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = new URL(`${API_BASE_URL}${cleanEndpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function request<T>(
  method: string,
  endpoint: string,
  body?: unknown,
  config?: RequestConfig
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('auth_token');
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(config?.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (isFormData && headers['Content-Type']) {
    delete headers['Content-Type'];
  }

  const url = buildUrl(endpoint, config?.params);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw {
      message:
        'Tidak dapat terhubung ke server API (' +
        API_BASE_URL +
        '). Pastikan server backend Laravel sedang berjalan.',
      isNetworkError: true,
      originalError: networkErr,
    };
  }

  let parsedData: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    parsedData = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    parsedData = text ? { message: text } : null;
  }

  if (response.status === 401) {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_role');
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
  }

  if (!response.ok) {
    throw {
      response: {
        status: response.status,
        data: parsedData,
      },
      message:
        (parsedData as { message?: string } | null)?.message ||
        `HTTP Error ${response.status}`,
    };
  }

  return {
    data: parsedData as T,
    status: response.status,
  };
}

const api = {
  get: <T = unknown>(endpoint: string, config?: RequestConfig) =>
    request<T>('GET', endpoint, undefined, config),
  post: <T = unknown>(endpoint: string, body?: unknown, config?: RequestConfig) =>
    request<T>('POST', endpoint, body, config),
  put: <T = unknown>(endpoint: string, body?: unknown, config?: RequestConfig) =>
    request<T>('PUT', endpoint, body, config),
  patch: <T = unknown>(endpoint: string, body?: unknown, config?: RequestConfig) =>
    request<T>('PATCH', endpoint, body, config),
  delete: <T = unknown>(endpoint: string, config?: RequestConfig) =>
    request<T>('DELETE', endpoint, undefined, config),
};

export default api;
