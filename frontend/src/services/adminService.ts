import { apiClient } from '@/lib/api/config';
import type { PagedResult } from './articlesService';

export interface AuthorRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  reason: string;
  experience?: string;
  portfolioUrl?: string;
  status: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  roles?: string[];
  isBlocked?: boolean;
  createdAt: string;
}

class AdminService {
  // Author Requests
  async getAuthorRequests(page: number = 1, pageSize: number = 10): Promise<PagedResult<AuthorRequest>> {
    return apiClient.get<PagedResult<AuthorRequest>>(`/api/admin/author-requests?page=${page}&pageSize=${pageSize}`);
  }

  async approveAuthorRequest(id: string): Promise<AuthorRequest> {
    return apiClient.post<AuthorRequest>(`/api/admin/author-requests/${id}/approve`);
  }

  async rejectAuthorRequest(id: string, reason?: string): Promise<AuthorRequest> {
    return apiClient.post<AuthorRequest>(`/api/admin/author-requests/${id}/reject`, { reason });
  }

  // Users
  async getAllUsers(page: number = 1, pageSize: number = 10, searchQuery?: string): Promise<PagedResult<User>> {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
    });
    if (searchQuery) {
      queryParams.append('searchQuery', searchQuery);
    }
    return apiClient.get<PagedResult<User>>(`/api/admin/users?${queryParams.toString()}`);
  }

  async blockUser(id: string): Promise<void> {
    return apiClient.post<void>(`/api/admin/users/${id}/block`);
  }

  async unblockUser(id: string): Promise<void> {
    return apiClient.post<void>(`/api/admin/users/${id}/unblock`);
  }

  async updateUser(id: string, data: { fullName?: string; role?: string }): Promise<User> {
    const requestBody: any = {};
    if (data.fullName) requestBody.fullName = data.fullName;
    if (data.role) {
      requestBody.role = data.role.toLowerCase();
    }
    return apiClient.put<User>(`/api/admin/users/${id}`, requestBody);
  }

  async updateUserRole(id: string, role: 'user' | 'author' | 'admin'): Promise<User> {
    return apiClient.put<User>(`/api/admin/users/${id}`, { role: role.toLowerCase() });
  }

  async deleteUser(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/admin/users/${id}`);
  }
}

export const adminService = new AdminService();

