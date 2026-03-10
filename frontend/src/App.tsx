import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";
import Articles from "./pages/Articles";
import ArticleDetail from "./pages/ArticleDetail";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Auth from "./pages/Auth";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/admin/Login";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAuthorRequests from "./pages/admin/AdminAuthorRequests";
import AdminContent from "./pages/admin/AdminContent";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Terms from "./pages/Terms";
import Help from "./pages/Help";
import BecomeAuthor from "./pages/BecomeAuthor";
import Advertise from "./pages/Advertise";
import Privacy from "./pages/Privacy";
import Categories from "./pages/Categories";
import Search from "./pages/Search";
import Profile from "./pages/Profile";
import AuthorApply from "./pages/AuthorApply";
import CategoryDetail from "./pages/CategoryDetail";
import NotFound from "./pages/NotFound";

// Author pages
import AuthorLayout from "./components/author/AuthorLayout";
import AuthorDashboardPage from "./pages/author/AuthorDashboard";
import AuthorNewsList from "./pages/author/AuthorNewsList";
import AuthorNewsCreate from "./pages/author/AuthorNewsCreate";
import AuthorNewsEdit from "./pages/author/AuthorNewsEdit";
import AuthorArticlesList from "./pages/author/AuthorArticlesList";
import AuthorArticleCreate from "./pages/author/AuthorArticleCreate";
import AuthorArticleEdit from "./pages/author/AuthorArticleEdit";
import AuthorCoursesList from "./pages/author/AuthorCoursesList";
import AuthorCourseCreate from "./pages/author/AuthorCourseCreate";
import AuthorCourseEdit from "./pages/author/AuthorCourseEdit";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <ThemeProvider defaultTheme="light" storageKey="rtxp-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/news" element={<News />} />
                <Route path="/news/:slug" element={<NewsDetail />} />
                <Route path="/articles" element={<Articles />} />
                <Route path="/articles/:slug" element={<ArticleDetail />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:slug" element={<CourseDetail />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/author-requests" element={<AdminAuthorRequests />} />
                <Route path="/admin/content" element={<AdminContent />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/help" element={<Help />} />
                <Route path="/become-author" element={<BecomeAuthor />} />
                <Route path="/advertise" element={<Advertise />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/search" element={<Search />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/author-apply" element={<AuthorApply />} />
                <Route path="/categories/:slug" element={<CategoryDetail />} />
                
                {/* Author routes with layout */}
                <Route path="/author" element={<AuthorLayout />}>
                  <Route index element={<AuthorDashboardPage />} />
                  <Route path="dashboard" element={<AuthorDashboardPage />} />
                  <Route path="news" element={<AuthorNewsList />} />
                  <Route path="news/new" element={<AuthorNewsCreate />} />
                  <Route path="news/:id/edit" element={<AuthorNewsEdit />} />
                  <Route path="articles" element={<AuthorArticlesList />} />
                  <Route path="articles/new" element={<AuthorArticleCreate />} />
                  <Route path="articles/:id/edit" element={<AuthorArticleEdit />} />
                  <Route path="courses" element={<AuthorCoursesList />} />
                  <Route path="courses/new" element={<AuthorCourseCreate />} />
                  <Route path="courses/:id/edit" element={<AuthorCourseEdit />} />
                </Route>

                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;