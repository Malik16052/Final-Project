import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Newspaper,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Eye,
  Edit,
  Trash2,
  ChevronRight,
  TrendingUp,
  UserCheck,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const sidebarItems = [
  { name: "Panel", icon: LayoutDashboard, href: "/admin" },
  { name: "İstifadəçilər", icon: Users, href: "/admin/users" },
  { name: "Xəbərlər", icon: Newspaper, href: "/admin/news" },
  { name: "Məqalələr", icon: FileText, href: "/admin/articles" },
  { name: "Tənzimləmələr", icon: Settings, href: "/admin/settings" },
];

const stats = [
  { label: "Ümumi İstifadəçi", value: "1,234", icon: Users, change: "+12%" },
  { label: "Xəbərlər", value: "156", icon: Newspaper, change: "+5%" },
  { label: "Məqalələr", value: "89", icon: FileText, change: "+8%" },
  { label: "Baxış sayı", value: "45.2K", icon: Eye, change: "+23%" },
];

const recentNews = [
  {
    id: 1,
    title: "Azərbaycanda yeni texnoloji innovasiya mərkəzi açıldı",
    author: "Əli Məmmədov",
    status: "published",
    date: "20 Dek 2024",
  },
  {
    id: 2,
    title: "Elm sahəsində yeni tədqiqatlar",
    author: "Sara Hüseynova",
    status: "draft",
    date: "19 Dek 2024",
  },
  {
    id: 3,
    title: "Təhsil sistemində yeni islahatlar",
    author: "Rəşad Əliyev",
    status: "pending",
    date: "18 Dek 2024",
  },
];

const recentUsers = [
  { id: 1, name: "Kamran Rzayev", email: "kamran@example.com", role: "author", date: "20 Dek" },
  { id: 2, name: "Nigar Əhmədova", email: "nigar@example.com", role: "user", date: "19 Dek" },
  { id: 3, name: "Elşən Qurbanov", email: "elshen@example.com", role: "user", date: "18 Dek" },
];

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAdmin, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    } else if (!loading && user && !isAdmin) {
      toast({
        title: "İcazə yoxdur",
        description: "Admin panelinə giriş üçün admin səlahiyyəti lazımdır",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [user, isAdmin, loading, navigate, toast]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Yüklənir...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Dərc edilib</Badge>;
      case "draft":
        return <Badge variant="secondary">Qaralama</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20">Gözləyir</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-primary/10 text-primary">Admin</Badge>;
      case "author":
        return <Badge className="bg-accent/10 text-accent-foreground">Müəllif</Badge>;
      default:
        return <Badge variant="secondary">İstifadəçi</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-heading font-bold">
              R
            </div>
            <div>
              <span className="font-heading text-lg font-bold text-foreground">RTXP</span>
              <p className="text-xs text-muted-foreground">Admin Panel</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1">
            {sidebarItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-medium text-primary">
                  {user?.email?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{user?.email}</p>
                <p className="text-xs text-muted-foreground">Admin</p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
              Çıxış
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-border">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="font-heading text-xl font-bold text-foreground">İdarəetmə Paneli</h1>
                <p className="text-sm text-muted-foreground">Xoş gəldiniz, Admin</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button asChild>
                <Link to="/admin/news/new" className="gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Yeni xəbər</span>
                </Link>
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6">
          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-card rounded-2xl p-6 shadow-card"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <stat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-green-600 bg-green-500/10 px-2 py-1 rounded-full">
                    {stat.change}
                  </span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent News */}
            <div className="bg-card rounded-2xl shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-heading font-semibold text-lg text-foreground">
                  Son Xəbərlər
                </h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/admin/news" className="gap-1">
                    Hamısı <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="divide-y divide-border">
                {recentNews.map((news) => (
                  <div key={news.id} className="px-6 py-4 hover:bg-secondary/50 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-foreground truncate">
                          {news.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          {news.author} • {news.date}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(news.status)}
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Users */}
            <div className="bg-card rounded-2xl shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-heading font-semibold text-lg text-foreground">
                  Son İstifadəçilər
                </h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/admin/users" className="gap-1">
                    Hamısı <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="divide-y divide-border">
                {recentUsers.map((user) => (
                  <div key={user.id} className="px-6 py-4 hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {user.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-foreground">{user.name}</h3>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getRoleBadge(user.role)}
                        <span className="text-xs text-muted-foreground">{user.date}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 bg-card rounded-2xl p-6 shadow-card">
            <h2 className="font-heading font-semibold text-lg text-foreground mb-4">
              Sürətli Əməliyyatlar
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/admin/news/new">
                  <Newspaper className="h-5 w-5" />
                  <span>Yeni xəbər yarat</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/admin/articles/new">
                  <FileText className="h-5 w-5" />
                  <span>Yeni məqalə yarat</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/admin/users">
                  <UserCheck className="h-5 w-5" />
                  <span>İstifadəçiləri idarə et</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/">
                  <BookOpen className="h-5 w-5" />
                  <span>Sayta bax</span>
                </Link>
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
