import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronRight, Clock, Eye, Share2, Facebook, Twitter, Linkedin, ArrowLeft, User, Copy, Check } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { newsService } from "@/services/newsService";
import CommentsSection from "@/components/comments/CommentsSection";
import { ContentType } from "@/services/commentsService";
import { LikeButton } from "@/components/interactions/LikeButton";
import { FavoriteButton } from "@/components/interactions/FavoriteButton";
import { getMediaUrl } from "@/lib/utils/mediaUrl";
import { useToast } from "@/hooks/use-toast";

const NewsDetail = () => {
  const { slug } = useParams();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const { data: news, isLoading } = useQuery({
    queryKey: ['news', slug],
    queryFn: async () => {
      if (!slug) return null;
      return await newsService.getBySlug(slug);
    },
    enabled: !!slug
  });

  const { data: relatedNewsData } = useQuery({
    queryKey: ['related-news'],
    queryFn: async () => {
      const result = await newsService.getPublished(1, 10);
      return result.items.filter(n => n.slug !== slug).slice(0, 3);
    },
    enabled: !!news
  });

  const relatedNews = relatedNewsData || [];

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleShare = async (type: 'copy' | 'facebook' | 'twitter' | 'linkedin' | 'native') => {
    if (!news) return;
    
    const url = window.location.href;
    const title = news.title;
    const text = news.excerpt || news.title;

    switch (type) {
      case 'copy':
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          toast({
            title: "Kopyalandı",
            description: "Link kopyalandı",
          });
          setTimeout(() => setCopied(false), 2000);
        } catch (err) {
          toast({
            title: "Xəta",
            description: "Link kopyalanmadı",
            variant: "destructive",
          });
        }
        break;
      
      case 'facebook':
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(title)}`,
          '_blank',
          'width=600,height=400'
        );
        break;
      
      case 'twitter':
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
          '_blank',
          'width=600,height=400'
        );
        break;
      
      case 'linkedin':
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          '_blank',
          'width=600,height=400'
        );
        break;
      
      case 'native':
        if (navigator.share) {
          try {
            await navigator.share({
              title: title,
              text: text,
              url: url,
            });
          } catch (err) {
            // User cancelled or error occurred
          }
        } else {
          // Fallback to copy
          handleShare('copy');
        }
        break;
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <section className="gradient-hero py-8 lg:py-12">
          <div className="container mx-auto px-4">
            <Skeleton className="h-6 w-48 mb-6" />
            <Skeleton className="h-8 w-24 mb-4" />
            <Skeleton className="h-12 w-3/4 mb-6" />
            <Skeleton className="h-6 w-64" />
          </div>
        </section>
        <section className="py-10 lg:py-14">
          <div className="container mx-auto px-4">
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
        </section>
      </Layout>
    );
  }

  if (!news) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="font-heading text-3xl font-bold text-foreground mb-4">
            Xəbər tapılmadı
          </h1>
          <p className="text-muted-foreground mb-6">
            Axtardığınız xəbər mövcud deyil və ya silinib.
          </p>
          <Button asChild>
            <Link to="/news">Xəbərlərə qayıt</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="gradient-hero py-8 lg:py-12">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground transition-colors">
              Ana Səhifə
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/news" className="hover:text-primary-foreground transition-colors">
              Xəbərlər
            </Link>
            <ChevronRight className="h-4 w-4" />
            {/* <span className="text-primary-foreground">{news.category}</span> */}
          </nav>

          <Badge className="mb-4 bg-accent text-accent-foreground">
            Xəbər
          </Badge>

          <h1 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-primary-foreground mb-6 max-w-4xl">
            {news.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-primary-foreground/80">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <User className="h-5 w-5" />
              </div>
              <span>{news.authorName || "Anonim"}</span>
            </div>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDate(news.createdAt)}
              </span>
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              Xəbər
            </span>
            <div className="flex items-center gap-2">
              <LikeButton contentId={news.id} contentType={ContentType.News} />
              <FavoriteButton contentId={news.id} contentType={ContentType.News} />
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-10 lg:py-14">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Featured Image */}
              {news.coverImageUrl && (
                <div className="rounded-2xl overflow-hidden mb-8">
                  <img
                    src={getMediaUrl(news.coverImageUrl)}
                    alt={news.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {/* Article Content */}
              <article className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary">
                <p className="text-lg text-muted-foreground mb-6">{news.excerpt}</p>
                <div dangerouslySetInnerHTML={{ __html: news.content }} />
              </article>

              {/* Media Files Section */}
              {news.media && news.media.length > 0 && (
                <div className="mt-8 pt-8 border-t border-border">
                  <h3 className="font-heading font-semibold text-lg mb-4">Əlavə Fayllar</h3>
                  <div className="grid gap-4">
                    {news.media.map((file) => (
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

              {/* Share Section */}
              <div className="mt-10 pt-8 border-t border-border">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground">Paylaş:</span>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="rounded-full hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-950 dark:hover:border-blue-700 transition-colors"
                      onClick={() => handleShare('facebook')}
                      title="Facebook-da paylaş"
                    >
                      <Facebook className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="rounded-full hover:bg-sky-50 hover:border-sky-300 dark:hover:bg-sky-950 dark:hover:border-sky-700 transition-colors"
                      onClick={() => handleShare('twitter')}
                      title="Twitter/X-də paylaş"
                    >
                      <Twitter className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="rounded-full hover:bg-blue-50 hover:border-blue-300 dark:hover:bg-blue-950 dark:hover:border-blue-700 transition-colors"
                      onClick={() => handleShare('linkedin')}
                      title="LinkedIn-də paylaş"
                    >
                      <Linkedin className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="rounded-full hover:bg-primary/10 hover:border-primary transition-colors"
                      onClick={() => handleShare('copy')}
                      title="Linki kopyala"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-primary" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    {typeof navigator !== 'undefined' && 'share' in navigator && (
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="rounded-full hover:bg-muted transition-colors"
                        onClick={() => handleShare('native')}
                        title="Paylaş"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              <CommentsSection contentId={news.id} contentType={ContentType.News} />

              {/* Navigation */}
              <div className="mt-8 flex justify-between gap-4">
                <Button variant="outline" asChild className="flex-1">
                  <Link to="/news" className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Xəbərlərə qayıt
                  </Link>
                </Button>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-8">
              {/* Related News */}
              {relatedNews.length > 0 && (
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-4">
                    Əlaqəli xəbərlər
                  </h3>
                  <div className="space-y-4">
                    {relatedNews.map((item) => (
                      <Link
                        key={item.id}
                        to={`/news/${item.slug}`}
                        className="flex gap-4 group"
                      >
                        <img
                          src={getMediaUrl(item.coverImageUrl) || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=250&fit=crop"}
                          alt={item.title}
                          className="h-16 w-24 rounded-lg object-cover flex-shrink-0"
                        />
                        <div>
                          <h4 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                            {item.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">{formatDate(item.createdAt)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories */}
              {/* <div className="bg-card rounded-2xl p-6 shadow-card">
                <h3 className="font-heading font-semibold text-lg text-foreground mb-4">
                  Kateqoriyalar
                </h3>
                <div className="flex flex-wrap gap-2">
                  {["Texnologiya", "Elm", "Təhsil", "İqtisadiyyat", "Sağlamlıq"].map((cat) => (
                    <Badge key={cat} variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div> */}
            </aside>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default NewsDetail;
