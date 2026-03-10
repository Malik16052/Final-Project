import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Eye, Download, Calendar, User, ArrowLeft, PlayCircle, FileText, Clock, BookOpen } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { lessonsService } from "@/services/lessonsService";
import { useToast } from "@/hooks/use-toast";
import CommentsSection from "@/components/comments/CommentsSection";
import { ContentType } from "@/services/commentsService";
import { LikeButton } from "@/components/interactions/LikeButton";
import { FavoriteButton } from "@/components/interactions/FavoriteButton";


const CourseDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!course) return;
    
    // Create printable content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${course.title}</title>
        <style>
          body { font-family: 'Georgia', serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; line-height: 1.8; }
          h1 { font-size: 28px; margin-bottom: 10px; }
          .meta { color: #666; margin-bottom: 30px; font-size: 14px; }
          .content { font-size: 16px; }
          .content h2 { font-size: 22px; margin-top: 30px; }
          .content p { margin-bottom: 16px; }
        </style>
      </head>
      <body>
        <h1>${course.title}</h1>
        <div class="meta">
          ${course.authorName} | ${course.createdAt ? new Date(course.createdAt).toLocaleDateString('az-AZ') : ''}
        </div>
        <p><strong>Açıqlama:</strong> ${course.excerpt || ''}</p>
        <div class="content">${course.content || ''}</div>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
    
    toast({
      title: "Yükləmə hazırlanır",
      description: "Material çap pəncərəsində açıldı.",
    });
  };

  const { data: course, isLoading, error } = useQuery({
    queryKey: ['course', slug],
    queryFn: async () => {
      if (!slug) return null;
      return await lessonsService.getBySlug(slug);
    },
    enabled: !!slug
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <Skeleton className="h-10 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <Skeleton className="h-96 w-full" />
        </div>
      </Layout>
    );
  }

  if (error || !course) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Material tapılmadı</h1>
          <p className="text-muted-foreground mb-6">Axtardığınız material mövcud deyil və ya silinib.</p>
          <Link to="/courses">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Materiallara qayıt
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const publishedDate = course.createdAt 
    ? new Date(course.createdAt).toLocaleDateString('az-AZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : null;

  return (
    <Layout>
      {/* Header */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-4">
              <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
              <ChevronRight className="h-4 w-4" />
              <Link to="/courses" className="hover:text-primary-foreground">Dərs Materialları</Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-primary-foreground line-clamp-1">{course.title}</span>
            </nav>
            
            <div className="flex items-center gap-3 mb-4">
              <Badge className="bg-primary-foreground/20 text-primary-foreground">
                Dərs
              </Badge>
            </div>
            
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
              {course.title}
            </h1>
            
            {course.excerpt && (
              <p className="text-lg text-primary-foreground/80 mb-6">
                {course.excerpt}
              </p>
            )}
            
            <div className="flex flex-wrap items-center gap-4 text-primary-foreground/70">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{course.authorName}</span>
              </div>
              {publishedDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{publishedDate}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <LikeButton contentId={course.id} contentType={ContentType.LessonMaterial as number} />
                <FavoriteButton contentId={course.id} contentType={ContentType.LessonMaterial as number} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2">
              {/* Video */}
              {course.videoUrl && (() => {
                const isYouTube = course.videoUrl.includes('youtube.com') || course.videoUrl.includes('youtu.be');
                const isVimeo = course.videoUrl.includes('vimeo.com');
                
                if (isYouTube) {
                  // Extract YouTube video ID
                  let videoId = '';
                  if (course.videoUrl.includes('youtube.com/watch?v=')) {
                    videoId = course.videoUrl.split('watch?v=')[1]?.split('&')[0] || '';
                  } else if (course.videoUrl.includes('youtu.be/')) {
                    videoId = course.videoUrl.split('youtu.be/')[1]?.split('?')[0] || '';
                  } else if (course.videoUrl.includes('youtube.com/embed/')) {
                    videoId = course.videoUrl.split('embed/')[1]?.split('?')[0] || '';
                  }
                  
                  if (videoId) {
                    return (
                      <div className="rounded-2xl overflow-hidden mb-8 bg-black aspect-video">
                        <iframe
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title={course.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                    );
                  }
                }
                
                if (isVimeo) {
                  // Extract Vimeo video ID
                  const videoIdMatch = course.videoUrl.match(/vimeo.com\/(\d+)/);
                  const videoId = videoIdMatch ? videoIdMatch[1] : '';
                  
                  if (videoId) {
                    return (
                      <div className="rounded-2xl overflow-hidden mb-8 bg-black aspect-video">
                        <iframe
                          src={`https://player.vimeo.com/video/${videoId}`}
                          title={course.title}
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                    );
                  }
                }
                
                // Direct video file (MP4, WebM, etc.)
                return (
                  <div className="rounded-2xl overflow-hidden mb-8 bg-black">
                    <video
                      src={course.videoUrl}
                      controls
                      preload="metadata"
                      className="w-full h-auto"
                      style={{ maxHeight: '600px' }}
                      onError={(e) => {
                        console.error('Video yüklənmədi:', e);
                      }}
                    >
                      <source src={course.videoUrl} type="video/mp4" />
                      Brauzeriniz video elementini dəstəkləmir.
                    </video>
                  </div>
                );
              })()}

              {/* Course image */}
              {!course.videoUrl && course.coverImageUrl && (
                <div className="rounded-2xl overflow-hidden mb-8">
                  <img
                    src={course.coverImageUrl}
                    alt={course.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {/* Course content */}
              {course.content && (
                <div className="prose prose-lg max-w-none dark:prose-invert">
                  <div 
                    className="text-foreground leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: course.content }}
                  />
                </div>
              )}

              {/* Comments Section */}
              <CommentsSection contentId={course.id} contentType={ContentType.LessonMaterial} />

              {/* Back button */}
              <div className="mt-8 pt-8 border-t border-border">
                <Link to="/courses">
                  <Button variant="outline">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Bütün materiallar
                  </Button>
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-2xl p-6 shadow-card sticky top-24">
                <h3 className="font-heading font-semibold text-lg mb-4">Kurs haqqında</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>Müəllif</span>
                    </div>
                    <span className="font-medium">{course.authorName}</span>
                  </div>
                  {course.duration && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>Müddət</span>
                      </div>
                      <span className="font-medium">{course.duration}</span>
                    </div>
                  )}
                  {course.type && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <BookOpen className="h-4 w-4" />
                        <span>Tip</span>
                      </div>
                      <span className="font-medium">{course.type}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Tarix</span>
                    </div>
                    <span className="font-medium">{publishedDate || '—'}</span>
                  </div>
                </div>

                <Button className="w-full" size="lg" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Yüklə
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CourseDetail;
