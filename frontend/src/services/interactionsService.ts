import { apiClient } from '@/lib/api/config';
import { ContentType, type ContentTypeValue } from './commentsService';

export interface LikeStatus {
  isLiked: boolean;
  count: number;
}

export interface FavoriteStatus {
  isFavorite: boolean;
  count: number;
}

class InteractionsService {
  // Like operations
  async toggleLike(contentId: string, contentType: ContentTypeValue): Promise<LikeStatus> {
    return apiClient.post<LikeStatus>(
      `/api/likes/toggle?contentId=${contentId}&contentType=${contentType}`
    );
  }

  async getLikeStatus(contentId: string, contentType: ContentTypeValue): Promise<LikeStatus> {
    return apiClient.get<LikeStatus>(
      `/api/likes/status?contentId=${contentId}&contentType=${contentType}`
    );
  }

  async getLikeCount(contentId: string, contentType: ContentTypeValue): Promise<{ count: number }> {
    return apiClient.get<{ count: number }>(
      `/api/likes/count?contentId=${contentId}&contentType=${contentType}`
    );
  }

  // Favorite operations
  async toggleFavorite(contentId: string, contentType: ContentTypeValue): Promise<FavoriteStatus> {
    return apiClient.post<FavoriteStatus>(
      `/api/favorites/toggle?contentId=${contentId}&contentType=${contentType}`
    );
  }

  async getFavoriteStatus(contentId: string, contentType: ContentTypeValue): Promise<FavoriteStatus> {
    return apiClient.get<FavoriteStatus>(
      `/api/favorites/status?contentId=${contentId}&contentType=${contentType}`
    );
  }

  async getFavoriteCount(contentId: string, contentType: ContentTypeValue): Promise<{ count: number }> {
    return apiClient.get<{ count: number }>(
      `/api/favorites/count?contentId=${contentId}&contentType=${contentType}`
    );
  }
}

export const interactionsService = new InteractionsService();


