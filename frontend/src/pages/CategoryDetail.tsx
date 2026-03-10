import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, FileText, Newspaper, BookOpen, Eye, Calendar } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { lessonsService } from "@/services/lessonsService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const categoryNames: Record<string, string> = {
  programming: "Proqramlaşdırma",
  design: "Dizayn",
  marketing: "Marketinq",
  technology: "Texnologiya",
  economics: "İqtisadiyyat",
  business: "Biznes",
  international: "Beynəlxalq",
  art: "İncəsənət",
  law: "Hüquq",
  health: "Sağlamlıq",
  "personal-development": "Şəxsi İnkişaf",
  science: "Elm",
  general: "Ümumi",
};

const slugifyCategory = (value?: string) => {
  if (!value) return "";
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const CategoryDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [activeTab, setActiveTab] = useState('all');
  
  const categoryName = categoryNames[slug || ""] || slug || "Kateqoriya";

  const { data: articlesData, isLoading: articlesLoading } = useQuery({
    queryKey: ["category-articles", categoryName],
    queryFn: async () => {
      const result = await articlesService.getPublished(1, 1000);
      return result.items;
    },
  });

  const { data: newsData, isLoading: newsLoading } = useQuery({
    queryKey: ["category-news", categoryName],
    queryFn: async () => {
      const result = await newsService.getPublished(1, 1000);
      return result.items;
    },
  });

  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: ["category-courses", categoryName],
    queryFn: async () => {
      const result = await lessonsService.getPublished(1, 1000);
      return result.items;
    },
  });

  const articles = articlesData || [];
  const news = newsData || [];
  const courses = coursesData || [];

  const isLoading = articlesLoading || newsLoading || coursesLoading;

  const matchesCategory = useMemo(() => {
    return (item: { categoryName?: string; categoryId?: string }) => {
      if (!slug) return true;
      if (!item.categoryName) return false;
      
      // Direct name match (case-insensitive)
      const itemNameLower = item.categoryName.toLowerCase().trim();
      const categoryNameLower = categoryName.toLowerCase().trim();
      if (itemNameLower === categoryNameLower) {
        return true;
      }
      
      // Slug match (e.g., "texnologiya" -> "technology")
      const itemSlug = slugifyCategory(item.categoryName);
      return itemSlug === slug;
    };
  }, [slug, categoryName]);

  const filteredArticles = useMemo(
    () => articles.filter(matchesCategory),
    [articles, matchesCategory]
  );
  const filteredNews = useMemo(
    () => news.filter(matchesCategory),
    [news, matchesCategory]
  );
  const filteredCourses = useMemo(
    () => courses.filter(matchesCategory),
    [courses, matchesCategory]
  );

  const totalCount =
    filteredArticles.length + filteredNews.length + filteredCourses.length;

  const allContent = [
    ...filteredArticles.map((a) => ({ ...a, type: "article" as const })),
    ...filteredNews.map((n) => ({ ...n, type: "news" as const })),
    ...filteredCourses.map((c) => ({ ...c, type: "course" as const, excerpt: c.excerpt })),
  ].sort(
    (a, b) =>
      new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime()
  );

  const getFilteredContent = () => {
    switch (activeTab) {
      case "articles":
        return filteredArticles.map((a) => ({ ...a, type: "article" as const }));
      case "news":
        return filteredNews.map((n) => ({ ...n, type: "news" as const }));
      case "courses":
        return filteredCourses.map((c) => ({ ...c, type: "course" as const, excerpt: c.excerpt }));
      default:
        return allContent;
    }
  };

  const getTypeLink = (item: { slug: string; type: string }) => {
    switch (item.type) {
      case 'article': return `/articles/${item.slug}`;
      case 'news': return `/news/${item.slug}`;
      case 'course': return `/courses/${item.slug}`;
      default: return '/';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'article': return 'Məqalə';
      case 'news': return 'Xəbər';
      case 'course': return 'Dərs';
      default: return type;
    }
  };

  const formatDate = (date: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('az-AZ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <Link to="/categories" className="hover:text-primary-foreground">Kateqoriyalar</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">{categoryName}</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">
              {categoryName}
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Bu kateqoriyada {totalCount} məzmun var
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            <div className="text-center">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 mx-auto mb-2">
                <FileText className="h-5 w-5" />
              </div>
              <div className="font-heading text-2xl font-bold text-foreground">{filteredArticles.length}</div>
              <div className="text-sm text-muted-foreground">Məqalə</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-500/10 text-green-600 mx-auto mb-2">
                <Newspaper className="h-5 w-5" />
              </div>
              <div className="font-heading text-2xl font-bold text-foreground">{filteredNews.length}</div>
              <div className="text-sm text-muted-foreground">Xəbər</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-500/10 text-purple-600 mx-auto mb-2">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="font-heading text-2xl font-bold text-foreground">{filteredCourses.length}</div>
              <div className="text-sm text-muted-foreground">Dərs</div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-8">
              <TabsTrigger value="all">Hamısı ({totalCount})</TabsTrigger>
              <TabsTrigger value="articles">Məqalələr ({filteredArticles.length})</TabsTrigger>
              <TabsTrigger value="news">Xəbərlər ({filteredNews.length})</TabsTrigger>
              <TabsTrigger value="courses">Dərslər ({filteredCourses.length})</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              {isLoading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden bg-card">
                      <Skeleton className="aspect-video w-full" />
                      <div className="p-5 space-y-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : getFilteredContent().length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-muted-foreground text-lg">Bu kateqoriyada məzmun tapılmadı</p>
                  <Button variant="outline" className="mt-4" asChild>
                    <Link to="/categories">Digər kateqoriyalara bax</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {getFilteredContent().map((item) => (
                    <Link
                      key={`${item.type}-${item.id}`}
                      to={getTypeLink(item)}
                      className="group rounded-2xl overflow-hidden bg-card shadow-card hover:shadow-card-hover transition-all duration-300"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <img
                          src={getMediaUrl(item.coverImageUrl) || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop"}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-primary text-primary-foreground">
                            {getTypeLabel(item.type)}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-heading font-semibold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        {item.excerpt && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {item.excerpt}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(item.createdAt)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
};

export default CategoryDetail;
