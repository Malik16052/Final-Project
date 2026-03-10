import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Plus, Edit, Eye, FileText, Newspaper, BookOpen, BarChart } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { lessonsService } from "@/services/lessonsService";

const AuthorDashboard = () => {
  const { user, loading, isAuthor, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAuthor && !isAdmin) {
      navigate('/author/apply');
    }
  }, [user, loading, isAuthor, isAdmin, navigate]);

  const { data: myArticlesData } = useQuery({
    queryKey: ['my-articles', user?.id],
    queryFn: async () => {
      if (!user) return { items: [] };
      // TODO: Backend'de author-specific endpoint eklenmeli
      const result = await articlesService.getPublished(1, 1000);
      return { items: result.items.filter(a => a.authorName === user.fullName) };
    },
    enabled: !!user,
  });

  const { data: myNewsData } = useQuery({
    queryKey: ['my-news', user?.id],
    queryFn: async () => {
      if (!user) return { items: [] };
      // TODO: Backend'de author-specific endpoint eklenmeli
      const result = await newsService.getPublished(1, 1000);
      return { items: result.items.filter(n => n.authorName === user.fullName) };
    },
    enabled: !!user,
  });

  const { data: myCoursesData } = useQuery({
    queryKey: ['my-courses', user?.id],
    queryFn: async () => {
      if (!user) return { items: [] };
      // TODO: Backend'de author-specific endpoint eklenmeli
      const result = await lessonsService.getPublished(1, 1000);
      return { items: result.items.filter(l => l.authorName === user.fullName) };
    },
    enabled: !!user,
  });

  const myArticles = myArticlesData?.items || [];
  const myNews = myNewsData?.items || [];
  const myCourses = myCoursesData?.items || [];

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <p>Yüklənir...</p>
        </div>
      </Layout>
    );
  }

  const stats = [
    { 
      label: "Məqalələr", 
      value: myArticles.length, 
      published: myArticles.filter(a => a.isPublished).length,
      icon: FileText,
      color: "text-blue-600",
    },
    { 
      label: "Xəbərlər", 
      value: myNews.length, 
      published: myNews.filter(n => n.isPublished).length,
      icon: Newspaper,
      color: "text-green-600",
    },
    { 
      label: "Dərslər", 
      value: myCourses.length, 
      published: myCourses.filter(c => c.isPublished).length,
      icon: BookOpen,
      color: "text-purple-600",
    },
    { 
      label: "Ümumi Məzmun", 
      value: myArticles.length + myNews.length + myCourses.length,
      icon: BarChart,
      color: "text-orange-600",
    },
  ];

  const formatDate = (date: string | null) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('az-AZ');
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">Müəllif Paneli</span>
          </nav>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
                Müəllif Paneli
              </h1>
              <p className="text-primary-foreground/80">
                Məzmunlarınızı idarə edin
              </p>
            </div>
            <Button className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
              <Plus className="h-4 w-4 mr-2" />
              Yeni Məzmun
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-card rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
                {'published' in stat && (
                  <div className="text-xs text-muted-foreground mt-2">
                    {stat.published} yayımlanmış
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="articles">
            <TabsList className="mb-8">
              <TabsTrigger value="articles">
                <FileText className="h-4 w-4 mr-2" />
                Məqalələr ({myArticles.length})
              </TabsTrigger>
              <TabsTrigger value="news">
                <Newspaper className="h-4 w-4 mr-2" />
                Xəbərlər ({myNews.length})
              </TabsTrigger>
              <TabsTrigger value="courses">
                <BookOpen className="h-4 w-4 mr-2" />
                Dərslər ({myCourses.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="articles">
              {myArticles.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl">
                  <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Hələ məqalə yazmamısınız</h3>
                  <p className="text-muted-foreground mb-4">İlk məqalənizi yazmağa başlayın</p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Məqalə
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myArticles.map((article) => (
                    <div key={article.id} className="flex items-center justify-between p-4 bg-card rounded-xl">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{article.title}</h3>
                          <Badge variant={article.isPublished ? "default" : "secondary"}>
                            {article.isPublished ? 'Yayımda' : 'Qaralama'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(article.createdAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/articles/${article.slug}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="news">
              {myNews.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl">
                  <Newspaper className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Hələ xəbər yazmamısınız</h3>
                  <p className="text-muted-foreground mb-4">İlk xəbərinizi yazmağa başlayın</p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Xəbər
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myNews.map((news) => (
                    <div key={news.id} className="flex items-center justify-between p-4 bg-card rounded-xl">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{news.title}</h3>
                          <Badge variant={news.isPublished ? "default" : "secondary"}>
                            {news.isPublished ? 'Yayımda' : 'Qaralama'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(news.createdAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/news/${news.slug}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="courses">
              {myCourses.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl">
                  <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Hələ dərs yaratmamısınız</h3>
                  <p className="text-muted-foreground mb-4">İlk dərsinizi yaratmağa başlayın</p>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Dərs
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myCourses.map((course) => (
                    <div key={course.id} className="flex items-center justify-between p-4 bg-card rounded-xl">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{course.title}</h3>
                          <Badge variant={course.isPublished ? "default" : "secondary"}>
                            {course.isPublished ? 'Yayımda' : 'Qaralama'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(course.createdAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/courses/${course.slug}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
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

export default AuthorDashboard;
