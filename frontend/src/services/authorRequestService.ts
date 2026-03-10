import { apiClient } from '@/lib/api/config';

export interface AuthorRequestResponse {
  id: string;
  userId: string;
  userEmail: string;
  userName: string; // Backend'den FullName olarak geliyor
  reason: string; // Backend'de Motivation olarak kaydediliyor
  experience?: string;
  portfolioUrl?: string;
  status: 'pending' | 'approved' | 'rejected' | 'draft' | 'published'; // ContentStatus enum
  reviewedBy?: string;
  reviewerName?: string;
  createdAt: string;
  updatedAt?: string;
  reviewedAt?: string;
}

export interface AuthorApplyRequest {
  reason: string;
  experience?: string;
  portfolioUrl?: string;
}

class AuthorRequestService {
  async apply(request: AuthorApplyRequest): Promise<AuthorRequestResponse> {
    return apiClient.post<AuthorRequestResponse>('/api/Users/me/author-request', request);
  }

  async getMyRequest(): Promise<AuthorRequestResponse | null> {
    try {
      return await apiClient.get<AuthorRequestResponse>('/api/Users/me/author-request');
    } catch (error: any) {
      if (error.message?.includes('404') || error.message?.includes('tapılmadı')) {
        return null;
      }
      throw error;
    }
  }
}

export const authorRequestService = new AuthorRequestService();

