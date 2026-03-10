import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, X, FileText, Video, Image as ImageIcon, File, FileType } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { lessonsService } from "@/services/lessonsService";
import { useAuthorAuth } from "@/hooks/useAuthorAuth";
import { mediaService } from "@/services/mediaService";
import { categoriesService } from "@/services/categoriesService";
import { useQuery } from "@tanstack/react-query";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const types = ["video", "pdf", "interactive"];

const AuthorCourseEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthorAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState({ 
    title: "", 
    description: "", 
    content: "", 
    categoryId: "", 
    type: "video", 
    duration: "", 
    image_url: "",
    video_url: ""
  });
  const [uploadedMediaIds, setUploadedMediaIds] = useState<string[]>([]);
  const [uploadedMedia, setUploadedMedia] = useState<Array<{ id: string; fileName: string; size: number; type: string }>>([]);

  const { data: categories = [] } = useQuery({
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

  useEffect(() => { if (id && user) fetchCourse(); }, [id, user]);

  const fetchCourse = async () => {
    if (!id) return;
    try {
      const course = await lessonsService.getBySlug(id);
      if (course.authorName !== user?.fullName) {
        toast({ title: "Xəta", description: "Dərs tapılmadı", variant: "destructive" });
        navigate('/author/courses');
        return;
      }
      setFormData({
        title: course.title,
        description: course.excerpt || "",
        content: course.content || "",
        categoryId: course.categoryId || "",
        type: course.type || "video",
        duration: course.duration || "",
        image_url: course.coverImageUrl || "",
        video_url: course.videoUrl || ""
      });
      const mediaIds = course.mediaIds || [];
      setUploadedMediaIds(mediaIds);
      
      // Load existing media details
      if (course.media && course.media.length > 0) {
        const mediaDetails = course.media.map(m => ({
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
      toast({ title: "Xəta", description: error.message || "Dərs tapılmadı", variant: "destructive" });
      navigate('/author/courses');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;
    setIsLoading(true);
    try {
      const course = await lessonsService.getBySlug(id!);
      await lessonsService.update(course.id, {
        title: formData.title,
        content: formData.content || formData.description,
        excerpt: formData.description,
        coverImageUrl: formData.image_url || undefined,
        categoryId: formData.categoryId || undefined,
        duration: formData.duration || undefined,
        videoUrl: formData.video_url || undefined,
        type: formData.type || undefined,
        mediaIds: uploadedMediaIds.length > 0 ? uploadedMediaIds : undefined,
      });
      toast({ title: "Uğurlu", description: "Dərs yeniləndi" });
      navigate('/author/courses');
    } catch (error: any) {
      toast({ title: "Xəta", description: error.message || "Dərs yenilənə bilmədi", variant: "destructive" });
    }
    setIsLoading(false);
  };

  if (isFetching) return <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/author/courses')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-heading text-2xl font-bold">Dərsi Düzəlt</h1>
          <p className="text-muted-foreground">Dərs məlumatlarını yeniləyin</p>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader><CardTitle>Dərs Məlumatları</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Başlıq *</Label>
              <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Təsvir *</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Məzmun</Label>
              <Textarea value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={8} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Kateqoriya</Label>
                <Select value={formData.categoryId} onValueChange={(v) => setFormData({ ...formData, categoryId: v })}>
                  <SelectTrigger><SelectValue placeholder="Kateqoriya seçin" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tip</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Müddət</Label>
                <Input value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Şəkil (Üzlük)</Label>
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
            {formData.type === "video" && (
              <div className="space-y-2">
                <Label>Video URL</Label>
                <Input 
                  value={formData.video_url} 
                  onChange={(e) => setFormData({ ...formData, video_url: e.target.value })} 
                  placeholder="https://example.com/video.mp4"
                />
                <p className="text-xs text-muted-foreground">Video faylın birbaşa URL-ini daxil edin</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Dərs Materialları (PDF, Video, Sənəd)</Label>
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
              <Button type="button" variant="outline" onClick={() => navigate('/author/courses')}>Ləğv et</Button>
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

export default AuthorCourseEdit;
