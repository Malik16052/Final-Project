import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Clock, ChevronRight, Newspaper } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarFilter } from "@/components/SidebarFilter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { newsService } from "@/services/newsService";
import { categoriesService } from "@/services/categoriesService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const News = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const { data: newsData, isLoading } = useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      return await newsService.getPublished(1, 1000);
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesService.getActive(),
  });

  const newsItems = newsData?.items || [];
  
  const categoryOptions = categories.map(cat => ({
    id: cat.name.toLowerCase(),
    label: cat.name
  }));

  const handleCategoryChange = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories([...selectedCategories, optionId]);
    } else {
      setSelectedCategories(selectedCategories.filter(id => id !== optionId));
    }
  };

  let filteredNews = newsItems.filter((news) => {
    const matchesCategory = selectedCategories.length === 0 || 
      (news.categoryName && selectedCategories.includes(news.categoryName.toLowerCase()));
    const matchesSearch = news.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (news.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    return matchesCategory && matchesSearch;
  });

  // Sort
  if (sortBy === "popular") {
    filteredNews = [...filteredNews].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else {
    filteredNews = [...filteredNews].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('az-AZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Layout>
      {/* Page Header */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-4">
              <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-primary-foreground">Xəbərlər</span>
            </nav>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
              Xəbərlər
            </h1>
            <p className="text-lg text-primary-foreground/80">
              Ən son xəbərlər, hadisələr və yeniliklərdən xəbərdar olun
            </p>
          </div>
        </div>
      </section>

      {/* Content with Sidebar */}
      <section className="py-10 lg:py-14">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filter */}
            <aside className="lg:w-64 flex-shrink-0">
              <SidebarFilter
                title="Kateqoriyalar"
                options={categoryOptions}
                selectedOptions={selectedCategories}
                onOptionChange={handleCategoryChange}
                onClearAll={() => setSelectedCategories([])}
              />
            </aside>

            {/* News Grid */}
            <div className="flex-1">
              {/* Sort Dropdown */}
              <div className="flex justify-end mb-6">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px] bg-card">
                    <SelectValue placeholder="Sırala" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Ən yeni</SelectItem>
                    <SelectItem value="popular">Populyar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {isLoading ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden bg-card">
                      <Skeleton className="aspect-video w-full" />
                      <div className="p-5 space-y-3">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredNews.length === 0 ? (
                <div className="text-center py-12">
                  <Newspaper className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">Xəbər tapılmadı</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredNews.map((news, index) => (
                    <Link
                      key={news.id}
                      to={`/news/${news.slug}`}
                      className="group rounded-2xl overflow-hidden bg-card shadow-card hover:shadow-card-hover transition-all duration-300 animate-slide-up"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <img
                          src={getMediaUrl(news.coverImageUrl) || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop"}
                          alt={news.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-2">
                          <Badge variant="secondary" className="bg-background/90 text-foreground">
                            Xəbər
                          </Badge>
                          {news.categoryName && (
                            <Badge variant="secondary" className="bg-background/90 text-foreground">
                              {news.categoryName}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-heading font-semibold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {news.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {news.excerpt}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDate(news.createdAt)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default News;
