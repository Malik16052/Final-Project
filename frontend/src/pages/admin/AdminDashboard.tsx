import { useQuery } from "@tanstack/react-query";
import { Users, FileCheck, FileText, Newspaper, BookOpen, TrendingUp } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { lessonsService } from "@/services/lessonsService";
import { adminService } from "@/services/adminService";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

const AdminDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [authorRequests, articlesResult, newsResult, coursesResult, usersResult] = await Promise.all([
        adminService.getAuthorRequests(1, 1),
        articlesService.getAll(1, 1000),
        newsService.getAll(1, 1000),
        lessonsService.getAll(1, 1000),
        adminService.getAllUsers(1, 1), // Get users to get total count
      ]);

      const pendingArticles = articlesResult.items.filter(item => !item.isPublished).length;
      const pendingNews = newsResult.items.filter(item => !item.isPublished).length;
      const pendingCourses = coursesResult.items.filter(item => !item.isPublished).length;
      const pendingAuthors = authorRequests.items.filter(item => item.status === 'pending').length;

      return {
        users: usersResult.total || 0,
        pendingAuthors,
        pendingContent: pendingArticles + pendingNews + pendingCourses,
        totalContent: articlesResult.total + newsResult.total + coursesResult.total,
      };
    }
  });

  const { data: recentRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['recent-author-requests'],
    queryFn: async () => {
      const result = await adminService.getAuthorRequests(1, 5);
      return result.items.filter(item => item.status === 'pending');
    }
  });

  const { data: recentContent = [], isLoading: contentLoading } = useQuery({
    queryKey: ['recent-pending-content'],
    queryFn: async () => {
      const [articlesResult, newsResult, coursesResult] = await Promise.all([
        articlesService.getAll(1, 1000),
        newsService.getAll(1, 1000),
        lessonsService.getAll(1, 1000),
      ]);

      const articles = articlesResult.items.filter(item => !item.isPublished).slice(0, 3);
      const news = newsResult.items.filter(item => !item.isPublished).slice(0, 3);
      const courses = coursesResult.items.filter(item => !item.isPublished).slice(0, 3);

      const combined = [
        ...articles.map(a => ({ id: a.id, title: a.title, category: '-', created_at: a.createdAt, type: 'article' })),
        ...news.map(n => ({ id: n.id, title: n.title, category: '-', created_at: n.createdAt, type: 'news' })),
        ...courses.map(c => ({ id: c.id, title: c.title, category: '-', created_at: c.createdAt, type: 'course' })),
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      return combined.slice(0, 5);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'article': return 'Məqalə';
      case 'news': return 'Xəbər';
      case 'course': return 'Dərs';
      default: return type;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ümumi İstifadəçilər
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-2xl font-bold">{stats?.users}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending Müəllim Müraciətləri
              </CardTitle>
              <FileCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-2xl font-bold text-orange-500">{stats?.pendingAuthors}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending Kontent
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-2xl font-bold text-orange-500">{stats?.pendingContent}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ümumi Kontent
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-2xl font-bold text-green-500">{stats?.totalContent}</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Items */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Author Requests */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Son Müəllim Müraciətləri</CardTitle>
              <Link to="/admin/author-requests" className="text-sm text-primary hover:underline">
                Hamısına bax →
              </Link>
            </CardHeader>
            <CardContent>
              {requestsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentRequests.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Pending müraciət yoxdur</p>
              ) : (
                <div className="space-y-3">
                  {recentRequests.map((request: any) => (
                    <div key={request.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{request.userName || request.userEmail || 'Adsız'}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(request.createdAt)}</p>
                      </div>
                      <Badge variant="outline" className="text-orange-500 border-orange-500">
                        Pending
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Pending Content */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Son Pending Kontent</CardTitle>
              <Link to="/admin/content" className="text-sm text-primary hover:underline">
                Hamısına bax →
              </Link>
            </CardHeader>
            <CardContent>
              {contentLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentContent.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Pending kontent yoxdur</p>
              ) : (
                <div className="space-y-3">
                  {recentContent.map((item: any) => (
                    <div key={`${item.type}-${item.id}`} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.category} • {formatDate(item.created_at)}</p>
                      </div>
                      <Badge variant="secondary" className="ml-2">
                        {getTypeLabel(item.type)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
