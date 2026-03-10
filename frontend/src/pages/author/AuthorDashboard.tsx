import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Newspaper, FileText, BookOpen, Plus, Eye, Clock, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { lessonsService } from "@/services/lessonsService";
import { useAuthorAuth } from "@/hooks/useAuthorAuth";

const AuthorDashboard = () => {
  const { user } = useAuthorAuth();
  const [stats, setStats] = useState({
    newsCount: 0,
    articlesCount: 0,
    coursesCount: 0,
    pendingCount: 0,
    totalViews: 0,
  });
  const [recentItems, setRecentItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchRecentItems();
    }
  }, [user]);

  const fetchStats = async () => {
    if (!user) return;

    try {
      const [newsResult, articlesResult, coursesResult] = await Promise.all([
        newsService.getMy(1, 1000),
        articlesService.getMy(1, 1000),
        lessonsService.getMy(1, 1000),
      ]);

      const news = newsResult.items;
      const articles = articlesResult.items;
      const courses = coursesResult.items;

      // Debug: log first item to see structure
      if (news.length > 0) console.log('News item:', news[0]);
      if (articles.length > 0) console.log('Article item:', articles[0]);
      if (courses.length > 0) console.log('Course item:', courses[0]);

      const allItems = [...news, ...articles, ...courses];
      const pendingCount = allItems.filter(item => !item.isPublished).length;
      
      // Calculate total views - handle both camelCase and PascalCase, and undefined/null
      const totalViews = news.reduce((sum, item) => {
        const views = item.views ?? (item as any).Views ?? 0;
        return sum + (typeof views === 'number' ? views : 0);
      }, 0) +
      articles.reduce((sum, item) => {
        const views = item.views ?? (item as any).Views ?? 0;
        return sum + (typeof views === 'number' ? views : 0);
      }, 0) +
      courses.reduce((sum, item) => {
        const views = item.views ?? (item as any).Views ?? 0;
        return sum + (typeof views === 'number' ? views : 0);
      }, 0);

      console.log('Total views calculated:', totalViews, { news: news.length, articles: articles.length, courses: courses.length });

      setStats({
        newsCount: news.length,
        articlesCount: articles.length,
        coursesCount: courses.length,
        pendingCount,
        totalViews,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchRecentItems = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      const [newsResult, articlesResult, coursesResult] = await Promise.all([
        newsService.getMy(1, 1000),
        articlesService.getMy(1, 1000),
        lessonsService.getMy(1, 1000),
      ]);

      const news = newsResult.items;
      const articles = articlesResult.items;
      const courses = coursesResult.items;

      const items = [
        ...news.map((item: any) => ({ ...item, type: 'news', created_at: item.createdAt, is_published: item.isPublished })),
        ...articles.map((item: any) => ({ ...item, type: 'article', created_at: item.createdAt, is_published: item.isPublished })),
        ...courses.map((item: any) => ({ ...item, type: 'course', created_at: item.createdAt, is_published: item.isPublished })),
      ]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);

      setRecentItems(items);
    } catch (error) {
      console.error('Failed to fetch recent items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'news': return 'Xəbər';
      case 'article': return 'Məqalə';
      case 'course': return 'Dərs';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'news': return 'bg-blue-500/10 text-blue-500';
      case 'article': return 'bg-green-500/10 text-green-500';
      case 'course': return 'bg-purple-500/10 text-purple-500';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Ana Səhifə
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">Author Dashboard</span>
      </nav>

      <div>
        <h1 className="font-heading text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Xoş gəldiniz, müəllim panelinə</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Xəbərlər
            </CardTitle>
            <Newspaper className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newsCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Məqalələr
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.articlesCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dərslər
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.coursesCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gözləyən
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Baxışlar
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalViews}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:border-primary transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Newspaper className="h-5 w-5 text-blue-500" />
              Yeni Xəbər
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/author/news/new">
                <Plus className="h-4 w-4 mr-2" />
                Yarat
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:border-primary transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-green-500" />
              Yeni Məqalə
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/author/articles/new">
                <Plus className="h-4 w-4 mr-2" />
                Yarat
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:border-primary transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5 text-purple-500" />
              Yeni Dərs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/author/courses/new">
                <Plus className="h-4 w-4 mr-2" />
                Yarat
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Items */}
      <Card>
        <CardHeader>
          <CardTitle>Son Əlavələr</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Yüklənir...</div>
          ) : recentItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Hələ heç bir məzmun əlavə etməmisiniz
            </div>
          ) : (
            <div className="space-y-3">
              {recentItems.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(item.type)}`}>
                      {getTypeLabel(item.type)}
                    </span>
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.is_published 
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-yellow-500/10 text-yellow-500'
                    }`}>
                      {item.is_published ? 'Dərc edilib' : 'Gözləyir'}
                    </span>
                    <Link
                      to={`/author/${item.type === 'article' ? 'articles' : item.type === 'course' ? 'courses' : 'news'}/${item.id}/edit`}
                      className="text-primary hover:underline text-sm"
                    >
                      Düzəliş et
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthorDashboard;
