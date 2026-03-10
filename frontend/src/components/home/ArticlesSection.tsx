import { Link } from "react-router-dom";
import { ArrowRight, FileText, Eye } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { articlesService } from "@/services/articlesService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

export const ArticlesSection = () => {
  const { data: articlesData, isLoading } = useQuery({
    queryKey: ['articles-home'],
    queryFn: async () => {
      const result = await articlesService.getPublished(1, 4);
      return result.items;
    }
  });

  const articles = articlesData || [];

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <section className="py-16 lg:py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
              Elmi Məqalələr
            </h2>
            <p className="text-muted-foreground">
              Ən son elmi tədqiqatlar və analitik məqalələr
            </p>
          </div>
          <Link to="/articles">
            <Button variant="outline" className="gap-2">
              Bütün Məqalələr
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Articles Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <Card key={i} className="bg-card border-0 shadow-card">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-10 w-10 rounded-full" />
                  </div>
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-3/4 mt-2" />
                </CardHeader>
                <CardContent className="pb-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full mt-2" />
                </CardContent>
                <CardFooter className="pt-3 border-t border-border">
                  <Skeleton className="h-4 w-full" />
                </CardFooter>
              </Card>
            ))
          ) : (
            articles.map((article, index) => (
              <Card
                key={article.id}
                className="group bg-card border-0 shadow-card hover:shadow-card-hover transition-all duration-300 animate-slide-up overflow-hidden"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {article.coverImageUrl && (
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={getMediaUrl(article.coverImageUrl)} 
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="secondary">Məqalə</Badge>
                    {!article.coverImageUrl && (
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                    )}
                  </div>
                  <Link to={`/articles/${article.slug}`}>
                    <h3 className="font-heading font-semibold text-lg text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {article.title}
                    </h3>
                  </Link>
                </CardHeader>
                <CardContent className="pb-3">
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                    {article.excerpt}
                  </p>
                </CardContent>
                <CardFooter className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between w-full text-xs text-muted-foreground">
                    <span>{article.authorName}</span>
                    <span>{formatDate(article.createdAt)}</span>
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>
    </section>
  );
};