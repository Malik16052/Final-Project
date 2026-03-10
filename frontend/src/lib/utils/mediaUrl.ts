import { API_BASE_URL } from '../api/config';

/**
 * Converts a media URL to an absolute URL.
 * If the URL is already absolute (starts with http:// or https://), returns it as-is.
 * If the URL is relative (starts with /api/media/), converts it to use the serve endpoint.
 * 
 * @param url - The media URL (can be relative or absolute)
 * @returns The absolute URL that can be used in img src
 */
export async function getMediaUrlAsync(url: string | undefined | null): Promise<string> {
  if (!url) {
    return '';
  }

  // If already absolute URL (presigned URL from S3), return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // If relative URL starting with /api/media/, convert to serve endpoint
  if (url.startsWith('/api/media/')) {
    // Extract media ID from URL like /api/media/{id}/serve
    const match = url.match(/\/api\/media\/([^\/]+)/);
    if (match && match[1]) {
      const mediaId = match[1];
      // Use /url endpoint to get presigned URL
      try {
        const response = await fetch(`${API_BASE_URL}/api/media/${mediaId}/url`);
        if (response.ok) {
          const data = await response.json();
          return data.url || `${API_BASE_URL}${url}`;
        }
      } catch (error) {
        console.error('Failed to get presigned URL:', error);
      }
    }
    // Fallback to serve endpoint
    return `${API_BASE_URL}${url}`;
  }

  // For other relative URLs, assume they're API endpoints
  if (url.startsWith('/')) {
    return `${API_BASE_URL}${url}`;
  }

  // Return as-is if it doesn't match any pattern
  return url;
}

/**
 * Synchronous version - returns the serve endpoint URL.
 * Browser will follow the redirect to presigned URL.
 */
export function getMediaUrl(url: string | undefined | null): string {
  if (!url) {
    return '';
  }

  // If already absolute URL (presigned URL from S3), return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // If relative URL starting with /api/media/, prepend API base URL
  if (url.startsWith('/api/media/')) {
    return `${API_BASE_URL}${url}`;
  }

  // For other relative URLs, assume they're API endpoints
  if (url.startsWith('/')) {
    return `${API_BASE_URL}${url}`;
  }

  // Return as-is if it doesn't match any pattern
  return url;
}

