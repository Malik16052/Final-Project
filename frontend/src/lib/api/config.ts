export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

export const apiClient = {
  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('auth_token');

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      // If headers is a Headers object, use set; otherwise, modify the object safely
      if (headers instanceof Headers) {
        headers.set('Authorization', `Bearer ${token}`);
      } else if (typeof headers === 'object' && headers !== null) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        let errorMessage = response.statusText;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.title || errorData.error || response.statusText;
          
          // FluentValidation errors
          if (errorData.errors) {
            const validationErrors = Object.entries(errorData.errors)
              .map(([key, value]: [string, any]) => {
                if (Array.isArray(value)) {
                  return `${key}: ${value.join(', ')}`;
                }
                return `${key}: ${value}`;
              })
              .join('; ');
            if (validationErrors) {
              errorMessage = validationErrors;
            }
          }
        } catch {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText;
        }
        throw new Error(errorMessage || `HTTP error! status: ${response.status}`);
      }

      // Handle 204 No Content response (DELETE operations)
      if (response.status === 204) {
        return undefined as T;
      }

      // Check if response has content
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        return undefined as T;
      }

      const text = await response.text();
      if (!text || text.trim() === '') {
        return undefined as T;
      }

      try {
        return JSON.parse(text);
      } catch {
        return undefined as T;
      }
    } catch (error: any) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Backend API-ə qoşula bilmədi. Zəhmət olmasa backend-in işlədiyini yoxlayın.');
      }
      throw error;
    }
  },

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  },

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  },

  async upload<T>(endpoint: string, file: File): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('auth_token');

    const formData = new FormData();
    formData.append('file', file);

    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        let errorMessage = response.statusText;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.title || errorData.error || response.statusText;
          
          // FluentValidation errors
          if (errorData.errors) {
            const validationErrors = Object.entries(errorData.errors)
              .map(([key, value]: [string, any]) => {
                if (Array.isArray(value)) {
                  return `${key}: ${value.join(', ')}`;
                }
                return `${key}: ${value}`;
              })
              .join('; ');
            if (validationErrors) {
              errorMessage = validationErrors;
            }
          }
        } catch {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText;
        }
        throw new Error(errorMessage || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Backend API-ə qoşula bilmədi. Zəhmət olmasa backend-in işlədiyini yoxlayın.');
      }
      throw error;
    }
  },
};

