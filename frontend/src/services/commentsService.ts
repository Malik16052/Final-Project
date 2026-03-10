import { apiClient } from '@/lib/api/config';
import type { PagedResult } from './articlesService';

export const ContentType = {
  News: 1,
  Article: 2,
  LessonMaterial: 3
} as const;

export type ContentTypeValue = typeof ContentType[keyof typeof ContentType];

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  parentId?: string;
  createdAt: string;
  updatedAt?: string;
  replies?: Comment[];
}

export interface CommentCreateRequest {
  contentType: ContentTypeValue;
  contentId: string;
  text: string;
  parentId?: string;
}

export interface CommentUpdateRequest {
  text: string;
}

class CommentsService {
  async getForContent(
    contentId: string,
    contentType: ContentTypeValue,
    page: number = 1,
    pageSize: number = 50
  ): Promise<PagedResult<Comment>> {
    return apiClient.get<PagedResult<Comment>>(
      `/api/comments?contentId=${contentId}&contentType=${contentType}&page=${page}&pageSize=${pageSize}`
    );
  }

  async create(request: CommentCreateRequest): Promise<Comment> {
    return apiClient.post<Comment>('/api/comments', request);
  }

  async update(id: string, request: CommentUpdateRequest): Promise<Comment> {
    return apiClient.put<Comment>(`/api/comments/${id}`, request);
  }

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/comments/${id}`);
  }
}

export const commentsService = new CommentsService();

