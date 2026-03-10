import { apiClient } from '@/lib/api/config';
import type { PagedResult, ContentCreateRequest } from './articlesService';

export interface ContentUpdateRequest {
  title: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  categoryId?: string;
  mediaIds?: string[];
}

export interface MediaFile {
  id: string;
  url: string;
  type: string;
  mimeType: string;
  sizeBytes: number;
  originalFileName: string;
  createdAt: string;
}

export interface News {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  isPublished: boolean;
  status: string;
  authorId: string;
  authorName: string;
  categoryId?: string;
  categoryName?: string;
  views: number;
  createdAt: string;
  mediaIds?: string[];
  media?: MediaFile[];
}

class NewsService {
  async getBySlug(slug: string): Promise<News> {
    return apiClient.get<News>(`/api/news/${slug}`);
  }

  async getPublished(page: number = 1, pageSize: number = 10): Promise<PagedResult<News>> {
    return apiClient.get<PagedResult<News>>(`/api/news?page=${page}&pageSize=${pageSize}`);
  }

  async create(request: ContentCreateRequest): Promise<News> {
    return apiClient.post<News>('/api/news', request);
  }

  async update(id: string, request: ContentUpdateRequest): Promise<News> {
    return apiClient.put<News>(`/api/news/${id}`, request);
  }

  async publish(id: string, isPublished: boolean = true): Promise<void> {
    return apiClient.post<void>(`/api/news/${id}/publish?isPublished=${isPublished}`);
  }

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/news/${id}`);
  }

  async getMy(page: number = 1, pageSize: number = 1000): Promise<PagedResult<News>> {
    return apiClient.get<PagedResult<News>>(`/api/news/me?page=${page}&pageSize=${pageSize}`);
  }

  async getAll(page: number = 1, pageSize: number = 1000): Promise<PagedResult<News>> {
    return apiClient.get<PagedResult<News>>(`/api/news/all?page=${page}&pageSize=${pageSize}`);
  }
}

export const newsService = new NewsService();

