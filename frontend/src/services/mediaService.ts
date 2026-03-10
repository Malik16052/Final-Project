import { apiClient } from '@/lib/api/config';

export interface Media {
  id: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface UploadMediaResponse {
  mediaId: string;
  url: string;
}

class MediaService {
  async upload(file: File): Promise<UploadMediaResponse> {
    return apiClient.upload<UploadMediaResponse>('/api/media/upload', file);
  }

  async getById(mediaId: string): Promise<Media> {
    return apiClient.get<Media>(`/api/media/${mediaId}`);
  }

  async delete(mediaId: string): Promise<void> {
    return apiClient.delete<void>(`/api/media/${mediaId}`);
  }

  async getPresignedUrl(mediaId: string): Promise<{ url: string }> {
    return apiClient.get<{ url: string }>(`/api/media/${mediaId}/presigned-url`);
  }
}

export const mediaService = new MediaService();

