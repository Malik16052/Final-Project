import { apiClient } from '@/lib/api/config';
import type { PagedResult, ContentCreateRequest, ContentUpdateRequest } from './articlesService';

export interface MediaFile {
  id: string;
  url: string;
  type: string;
  mimeType: string;
  sizeBytes: number;
  originalFileName: string;
  createdAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  isPublished: boolean;
  status: string;
  authorId?: string;
  authorName: string;
  categoryId?: string;
  categoryName?: string;
  duration?: string;
  videoUrl?: string;
  type?: string;
  views: number;
  createdAt: string;
  mediaIds?: string[];
  media?: MediaFile[];
}

class LessonsService {
  async getBySlug(slug: string): Promise<Lesson> {
    return apiClient.get<Lesson>(`/api/lessons/${slug}`);
  }

  async getPublished(page: number = 1, pageSize: number = 10): Promise<PagedResult<Lesson>> {
    return apiClient.get<PagedResult<Lesson>>(`/api/lessons?page=${page}&pageSize=${pageSize}`);
  }

  async create(request: ContentCreateRequest): Promise<Lesson> {
    return apiClient.post<Lesson>('/api/lessons', request);
  }

  async update(id: string, request: ContentUpdateRequest): Promise<Lesson> {
    return apiClient.put<Lesson>(`/api/lessons/${id}`, request);
  }

  async publish(id: string, isPublished: boolean = true): Promise<void> {
    return apiClient.post<void>(`/api/lessons/${id}/publish?isPublished=${isPublished}`);
  }

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/lessons/${id}`);
  }

  async getMy(page: number = 1, pageSize: number = 1000): Promise<PagedResult<Lesson>> {
    return apiClient.get<PagedResult<Lesson>>(`/api/lessons/me?page=${page}&pageSize=${pageSize}`);
  }

  async getAll(page: number = 1, pageSize: number = 1000): Promise<PagedResult<Lesson>> {
    return apiClient.get<PagedResult<Lesson>>(`/api/lessons/all?page=${page}&pageSize=${pageSize}`);
  }
}

export const lessonsService = new LessonsService();

