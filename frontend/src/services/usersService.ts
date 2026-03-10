import { apiClient } from '@/lib/api/config';
import type { User } from './authService';

export interface UpdateMeRequest {
  fullName?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangeEmailRequest {
  newEmail: string;
  password: string;
}

class UsersService {
  async getMe(): Promise<User> {
    return apiClient.get<User>('/api/users/me');
  }

  async updateMe(request: UpdateMeRequest): Promise<User> {
    return apiClient.put<User>('/api/users/me', request);
  }

  async changePassword(request: ChangePasswordRequest): Promise<void> {
    return apiClient.post<void>('/api/users/me/change-password', request);
  }

  async changeEmail(request: ChangeEmailRequest): Promise<void> {
    return apiClient.post<void>('/api/users/me/change-email', request);
  }

  async deleteMe(): Promise<void> {
    return apiClient.delete<void>('/api/users/me');
  }
}

export const usersService = new UsersService();

