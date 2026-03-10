import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Eye, Download, Calendar, User, ArrowLeft, Share2, Bookmark, BookmarkCheck, Check, Copy } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { articlesService } from "@/services/articlesService";
import { useToast } from "@/hooks/use-toast";
import CommentsSection from "@/components/comments/CommentsSection";
import { ContentType } from "@/services/commentsService";
import { LikeButton } from "@/components/interactions/LikeButton";
import { FavoriteButton } from "@/components/interactions/FavoriteButton";
import { getMediaUrl } from "@/lib/utils/mediaUrl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ArticleDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: article, isLoading, error } = useQuery({
    queryKey: ['article', slug],
    queryFn: async () => {
      if (!slug) return null;
      return await articlesService.getBySlug(slug);
    },
    enabled: !!slug
  });

  const handleShare = async (type: 'copy' | 'facebook' | 'twitter' | 'whatsapp') => {
    const url = window.location.href;
    const title = article?.title || '';

    switch (type) {
      case 'copy':
        await navigator.clipboard.writeText(url);
        setCopied(true);
        toast({
          title: "Link kopyalandı",
          description: "Məqalə linki buferə kopyalandı.",
        });
        setTimeout(() => setCopied(false), 2000);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`, '_blank');
        break;
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    toast({
      title: isSaved ? "Saxlanılanlardan silindi" : "Saxlanılanlara əlavə edildi",
      description: isSaved ? "Məqalə saxlanılanlardan silindi." : "Məqalə saxlanılanlara əlavə edildi.",
    });
  };

  const handleDownload = () => {
    if (!article) return;
    
    // Create printable content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${article.title}</title>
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
        <h1>${article.title}</h1>
        <div class="meta">
          ${article.authorName || 'Anonim'} | ${article.createdAt ? new Date(article.createdAt).toLocaleDateString('az-AZ') : ''}
        </div>
        <div class="content">${article.content}</div>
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
      description: "Məqalə çap pəncərəsində açıldı.",
    });
  };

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

  if (error || !article) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Məqalə tapılmadı</h1>
          <p className="text-muted-foreground mb-6">Axtardığınız məqalə mövcud deyil və ya silinib.</p>
          <Link to="/articles">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Məqalələrə qayıt
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const authorName = article.authorName || "Anonim";
  const publishedDate = article.createdAt 
    ? new Date(article.createdAt).toLocaleDateString('az-AZ', {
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
              <Link to="/articles" className="hover:text-primary-foreground">Məqalələr</Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-primary-foreground line-clamp-1">{article.title}</span>
            </nav>
            
            <Badge className="mb-4 bg-primary-foreground/20 text-primary-foreground">
              Məqalə
            </Badge>
            
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
              {article.title}
            </h1>
            
            {article.excerpt && (
              <p className="text-lg text-primary-foreground/80 mb-6">
                {article.excerpt}
              </p>
            )}
            
            <div className="flex flex-wrap items-center gap-4 text-primary-foreground/70">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{authorName}</span>
              </div>
              {publishedDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{publishedDate}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>Məqalə</span>
              </div>
              <div className="flex items-center gap-2">
                <LikeButton contentId={article.id} contentType={ContentType.Article} />
                <FavoriteButton contentId={article.id} contentType={ContentType.Article} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Action buttons */}
            <div className="flex items-center gap-3 mb-8">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    {copied ? <Check className="h-4 w-4 mr-2" /> : <Share2 className="h-4 w-4 mr-2" />}
                    Paylaş
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => handleShare('copy')}>
                    <Copy className="h-4 w-4 mr-2" />
                    Linki kopyala
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleShare('facebook')}>
                    Facebook
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleShare('twitter')}>
                    Twitter / X
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleShare('whatsapp')}>
                    WhatsApp
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button variant="outline" size="sm" onClick={handleSave}>
                {isSaved ? (
                  <BookmarkCheck className="h-4 w-4 mr-2 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4 mr-2" />
                )}
                {isSaved ? "Saxlanıldı" : "Saxla"}
              </Button>
              
              <Button size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Yüklə
              </Button>
            </div>

            {/* Article image */}
            {article.coverImageUrl && (
              <div className="rounded-2xl overflow-hidden mb-8">
                <img
                  src={getMediaUrl(article.coverImageUrl)}
                  alt={article.title}
                  className="w-full h-auto object-cover"
                />
              </div>
            )}

            {/* Article content */}
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <div 
                className="text-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </div>

            {/* Media Files Section */}
            {article.media && article.media.length > 0 && (
              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="font-heading font-semibold text-lg mb-4">Əlavə Fayllar</h3>
                <div className="grid gap-4">
                  {article.media.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{file.originalFileName}</p>
                        <p className="text-sm text-muted-foreground">
                          {(file.sizeBytes / 1024).toFixed(2)} KB • {file.mimeType}
                        </p>
                      </div>
                      <a
                        href={getMediaUrl(file.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                      >
                        Yüklə
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

              {/* Comments Section */}
            <CommentsSection contentId={article.id} contentType={ContentType.Article} />

            {/* Back button */}
            <div className="mt-8 pt-8 border-t border-border">
              <Link to="/articles">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Bütün məqalələr
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ArticleDetail;
