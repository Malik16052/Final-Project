import { Link } from "react-router-dom";
import { ArrowRight, Clock, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { newsService } from "@/services/newsService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

export const NewsSection = () => {
  const { data: newsData, isLoading } = useQuery({
    queryKey: ['news-home'],
    queryFn: async () => {
      const result = await newsService.getPublished(1, 4);
      return result.items;
    }
  });

  const newsItems = newsData || [];
  const featuredNews = newsItems.length > 0 ? newsItems[0] : null;
  const regularNews = newsItems.slice(1, 4);

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <section className="py-16 lg:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
              Son Xəbərlər
            </h2>
            <p className="text-muted-foreground">
              Ən son və ən aktual xəbərlərlə tanış olun
            </p>
          </div>
          <Link to="/news">
            <Button variant="outline" className="gap-2">
              Bütün Xəbərlər
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* News Grid */}
        {isLoading ? (
          <div className="grid lg:grid-cols-2 gap-6">
            <Skeleton className="aspect-[16/10] rounded-2xl" />
            <div className="flex flex-col gap-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
          </div>
        ) : newsItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Xəbər tapılmadı</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Featured News */}
            {featuredNews && (
              <Link
                to={`/news/${featuredNews.slug}`}
                className="group relative rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={getMediaUrl(featuredNews.coverImageUrl) || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop"}
                    alt={featuredNews.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <Badge className="mb-3 bg-accent text-accent-foreground hover:bg-accent">
                    Xəbər
                  </Badge>
                  <h3 className="font-heading text-xl md:text-2xl font-bold text-primary-foreground mb-3 group-hover:text-accent transition-colors">
                    {featuredNews.title}
                  </h3>
                  {featuredNews.excerpt && (
                    <p className="text-primary-foreground/80 mb-4 line-clamp-2">
                      {featuredNews.excerpt}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-primary-foreground/70">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {featuredNews.authorName || 'Müəllif'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {formatDate(featuredNews.createdAt)}
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Regular News */}
            <div className="flex flex-col gap-4">
              {regularNews.map((news) => (
                <Link
                  key={news.id}
                  to={`/news/${news.slug}`}
                  className="group flex gap-4 p-4 rounded-xl bg-card shadow-card hover:shadow-card-hover transition-all duration-300"
                >
                  <div className="flex-shrink-0 w-32 h-24 rounded-lg overflow-hidden">
                    <img
                      src={getMediaUrl(news.coverImageUrl) || "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&h=400&fit=crop"}
                      alt={news.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Badge variant="secondary" className="mb-2 text-xs">
                      Xəbər
                    </Badge>
                    <h3 className="font-heading font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {news.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {news.authorName || 'Müəllif'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(news.createdAt)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
