import { apiClient } from '@/lib/api/config';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
}

class CategoriesService {
  async getAll(): Promise<Category[]> {
    return apiClient.get<Category[]>('/api/Categories');
  }

  async getActive(): Promise<Category[]> {
    return apiClient.get<Category[]>('/api/Categories/active');
  }

  async getBySlug(slug: string): Promise<Category> {
    return apiClient.get<Category>(`/api/Categories/${slug}`);
  }
}

export const categoriesService = new CategoriesService();



