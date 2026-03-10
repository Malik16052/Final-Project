import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, X, FileText, Video, Image as ImageIcon, File, FileType } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { articlesService } from "@/services/articlesService";
import { useAuthorAuth } from "@/hooks/useAuthorAuth";
import { mediaService } from "@/services/mediaService";
import { categoriesService, type Category } from "@/services/categoriesService";
import { useQuery } from "@tanstack/react-query";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const AuthorArticleEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthorAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    categoryId: "",
    image_url: "",
  });
  const [uploadedMediaIds, setUploadedMediaIds] = useState<string[]>([]);
  const [uploadedMedia, setUploadedMedia] = useState<Array<{ id: string; fileName: string; size: number; type: string }>>([]);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => categoriesService.getActive(),
  });

  const getFileIcon = (mimeType: string, fileName: string) => {
    if (mimeType?.startsWith('image/')) return ImageIcon;
    if (mimeType?.startsWith('video/')) return Video;
    if (mimeType === 'application/pdf') return FileText;
    if (mimeType?.includes('word') || fileName?.endsWith('.doc') || fileName?.endsWith('.docx')) return FileType;
    return File;
  };

  const getFilePreview = (mimeType: string, fileId: string, fileName: string) => {
    if (mimeType?.startsWith('image/')) {
      return getMediaUrl(`/api/media/${fileId}/serve`);
    }
    return null;
  };

  useEffect(() => {
    if (id && user) {
      fetchArticle();
    }
  }, [id, user]);

  const fetchArticle = async () => {
    if (!id) return;

    try {
      // Backend'de slug ile get ediliyor, id ile değil
      const article = await articlesService.getBySlug(id);
      
      // Author kontrolü - backend'de zaten yapılıyor ama frontend'de de kontrol ediyoruz
      if (article.authorName !== user?.fullName) {
        toast({
          title: "Xəta",
          description: "Bu məqaləni düzəltmək icazəniz yoxdur",
          variant: "destructive",
        });
        navigate('/author/articles');
        return;
      }

      setFormData({
        title: article.title,
        content: article.content,
        excerpt: article.excerpt || "",
        categoryId: article.categoryId || "",
        image_url: article.coverImageUrl || "",
      });
      const mediaIds = article.mediaIds || [];
      setUploadedMediaIds(mediaIds);
      
      // Load existing media details
      if (article.media && article.media.length > 0) {
        const mediaDetails = article.media.map(m => ({
          id: m.id,
          fileName: m.originalFileName,
          size: m.sizeBytes,
          type: m.mimeType
        }));
        setUploadedMedia(mediaDetails);
      } else {
        setUploadedMedia([]);
      }
      
      setIsFetching(false);
    } catch (error: any) {
      toast({
        title: "Xəta",
        description: error.message || "Məqalə tapılmadı",
        variant: "destructive",
      });
      navigate('/author/articles');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    if (!formData.title.trim() || !formData.content.trim()) {
      toast({
        title: "Xəta",
        description: "Başlıq və məzmun doldurulmalıdır",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Backend'de id Guid formatında, slug değil
      // Önce slug'dan article'ı bulup id'sini almalıyız veya backend'de slug ile update endpoint'i olmalı
      // Şimdilik id'yi slug olarak kullanıyoruz, backend'de slug ile update yapılabilir
      const article = await articlesService.getBySlug(id);
      await articlesService.update(article.id, {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt || formData.content.substring(0, 150),
        coverImageUrl: formData.image_url || undefined,
        categoryId: formData.categoryId || undefined,
        mediaIds: uploadedMediaIds.length > 0 ? uploadedMediaIds : undefined,
      });

      toast({
        title: "Uğurlu",
        description: "Məqalə yeniləndi",
      });
      navigate('/author/articles');
    } catch (error: any) {
      toast({
        title: "Xəta",
        description: error.message || "Məqalə yenilənə bilmədi",
        variant: "destructive",
      });
    }

    setIsLoading(false);
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/author/articles')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-heading text-2xl font-bold">Məqaləni Düzəlt</h1>
          <p className="text-muted-foreground">Məqalə məlumatlarını yeniləyin</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Məqalə Məlumatları</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Başlıq *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Məqalənin başlığı"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Qısa Təsvir</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                placeholder="Məqalənin qısa təsviri"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Məzmun *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Məqalənin tam mətni"
                rows={10}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Kateqoriya</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Kateqoriya seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Şəkil</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    try {
                      const result = await mediaService.upload(file);
                      setFormData({ ...formData, image_url: result.url });
                    } catch (error: any) {
                      toast({
                        title: "Xəta",
                        description: error.message || "Şəkil yüklənə bilmədi",
                        variant: "destructive",
                      });
                    }
                  }
                }}
              />
              {formData.image_url && (
                <div className="relative mt-2">
                  <img src={getMediaUrl(formData.image_url)} alt="Preview" className="w-full h-48 object-cover rounded-lg border border-border" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={() => {
                      setFormData({ ...formData, image_url: "" });
                      toast({
                        title: "Silindi",
                        description: "Şəkil silindi",
                      });
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Əlavə Fayllar (PDF, Video, Sənəd)</Label>
              <Input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.mp4,.avi,.mov"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length > 0) {
                    try {
                      const uploadPromises = files.map(file => mediaService.upload(file));
                      const results = await Promise.all(uploadPromises);
                      const mediaIds = results.map(r => r.mediaId);
                      
                      // Get media details for display
                      const mediaDetailsPromises = results.map(async (r, index) => {
                        try {
                          const media = await mediaService.getById(r.mediaId);
                          return {
                            id: r.mediaId,
                            fileName: files[index].name,
                            size: files[index].size,
                            type: files[index].type
                          };
                        } catch {
                          return {
                            id: r.mediaId,
                            fileName: files[index].name,
                            size: files[index].size,
                            type: files[index].type
                          };
                        }
                      });
                      const mediaDetails = await Promise.all(mediaDetailsPromises);
                      
                      setUploadedMediaIds([...uploadedMediaIds, ...mediaIds]);
                      setUploadedMedia([...uploadedMedia, ...mediaDetails]);
                      toast({
                        title: "Uğurlu",
                        description: `${files.length} fayl yükləndi`,
                      });
                    } catch (error: any) {
                      toast({
                        title: "Xəta",
                        description: error.message || "Fayllar yüklənə bilmədi",
                        variant: "destructive",
                      });
                    }
                  }
                }}
              />
              {uploadedMedia.length > 0 && (
                <div className="mt-2 space-y-2">
                  <p className="text-sm text-muted-foreground">Yüklənmiş fayllar: {uploadedMedia.length}</p>
                  <div className="space-y-2">
                    {uploadedMedia.map((file) => {
                      const FileIcon = getFileIcon(file.type, file.fileName);
                      const previewUrl = getFilePreview(file.type, file.id, file.fileName);
                      return (
                        <div
                          key={file.id}
                          className="flex items-center gap-4 p-3 rounded-lg bg-muted border border-border hover:bg-muted/80 transition-colors"
                        >
                          {/* Preview/Icon */}
                          <div className="flex-shrink-0">
                            {previewUrl ? (
                              <div className="w-12 h-12 rounded-lg overflow-hidden border border-border">
                                <img
                                  src={previewUrl}
                                  alt={file.fileName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center">
                                <FileIcon className="h-6 w-6 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          
                          {/* File Info */}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{file.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.size / 1024).toFixed(2)} KB • {file.type || 'Fayl'}
                            </p>
                          </div>
                          
                          {/* Delete Button */}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                            onClick={() => {
                              setUploadedMediaIds(uploadedMediaIds.filter(id => id !== file.id));
                              setUploadedMedia(uploadedMedia.filter(m => m.id !== file.id));
                              toast({
                                title: "Silindi",
                                description: `${file.fileName} silindi`,
                              });
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate('/author/articles')}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? "Saxlanılır..." : "Saxla"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default AuthorArticleEdit;
