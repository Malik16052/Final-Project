import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

export const PopularSection = () => {
  const { data: popularItems = [], isLoading } = useQuery({
    queryKey: ['popular-content'],
    queryFn: async () => {
      // Fetch articles and news
      const [articlesResult, newsResult] = await Promise.all([
        articlesService.getPublished(1, 10),
        newsService.getPublished(1, 10),
      ]);

      // Combine and sort by creation date (most recent first)
      const combined = [
        ...articlesResult.items.map(a => ({ 
          id: a.id, 
          slug: a.slug, 
          title: a.title, 
          excerpt: a.excerpt, 
          type: 'article' as const,
          coverImageUrl: a.coverImageUrl,
          createdAt: a.createdAt,
        })),
        ...newsResult.items.map(n => ({ 
          id: n.id, 
          slug: n.slug, 
          title: n.title, 
          excerpt: n.excerpt, 
          type: 'news' as const,
          coverImageUrl: n.coverImageUrl,
          createdAt: n.createdAt,
        })),
      ].sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()).slice(0, 6);

      return combined;
    },
  });

  return (
    <section className="py-14 lg:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-primary mb-2">
              <TrendingUp className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Trend</span>
            </div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
              Ən Çox Oxunan
            </h2>
            <p className="text-muted-foreground mt-2">
              Platformamızda ən populyar məzmunlar
            </p>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-card">
                <Skeleton className="h-48 w-full" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularItems.map((item, index) => (
              <Link
                key={item.id}
                to={item.type === 'article' ? `/articles/${item.slug}` : `/news/${item.slug}`}
                className="group rounded-2xl overflow-hidden bg-card shadow-card hover:shadow-card-hover transition-all duration-300"
              >
                {/* Rank Badge */}
                <div className="relative">
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={getMediaUrl(item.coverImageUrl) || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop"}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute top-3 left-3 flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-heading font-bold text-lg">
                    {index + 1}
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge variant="secondary" className="bg-card/90">
                      {item.type === 'article' ? 'Məqalə' : 'Xəbər'}
                    </Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  {item.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {item.excerpt}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
