import { apiClient } from '@/lib/api/config';

export interface MediaFile {
  id: string;
  url: string;
  type: string;
  mimeType: string;
  sizeBytes: number;
  originalFileName: string;
  createdAt: string;
}

export interface Article {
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
  views: number;
  createdAt: string;
  mediaIds?: string[];
  media?: MediaFile[];
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ContentCreateRequest {
  title: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  categoryId?: string;
  duration?: string;
  videoUrl?: string;
  type?: string;
  mediaIds?: string[];
}

export interface ContentUpdateRequest {
  title: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  categoryId?: string;
  duration?: string;
  videoUrl?: string;
  type?: string;
  mediaIds?: string[];
}

class ArticlesService {
  async getBySlug(slug: string): Promise<Article> {
    return apiClient.get<Article>(`/api/articles/${slug}`);
  }

  async getPublished(page: number = 1, pageSize: number = 10): Promise<PagedResult<Article>> {
    return apiClient.get<PagedResult<Article>>(`/api/articles?page=${page}&pageSize=${pageSize}`);
  }

  async create(request: ContentCreateRequest): Promise<Article> {
    return apiClient.post<Article>('/api/articles', request);
  }

  async update(id: string, request: ContentUpdateRequest): Promise<Article> {
    return apiClient.put<Article>(`/api/articles/${id}`, request);
  }

  async publish(id: string, isPublished: boolean = true): Promise<void> {
    return apiClient.post<void>(`/api/articles/${id}/publish?isPublished=${isPublished}`);
  }

  async delete(id: string): Promise<void> {
    return apiClient.delete<void>(`/api/articles/${id}`);
  }

  async getMy(page: number = 1, pageSize: number = 1000): Promise<PagedResult<Article>> {
    return apiClient.get<PagedResult<Article>>(`/api/articles/me?page=${page}&pageSize=${pageSize}`);
  }

  async getAll(page: number = 1, pageSize: number = 1000): Promise<PagedResult<Article>> {
    return apiClient.get<PagedResult<Article>>(`/api/articles/all?page=${page}&pageSize=${pageSize}`);
  }
}

export const articlesService = new ArticlesService();

