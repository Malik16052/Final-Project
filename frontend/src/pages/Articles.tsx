import { useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Eye, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarFilter } from "@/components/SidebarFilter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { articlesService } from "@/services/articlesService";
import { categoriesService } from "@/services/categoriesService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const Articles = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const { data: articlesData, isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: async () => {
      return await articlesService.getPublished(1, 1000);
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesService.getActive(),
  });

  const articles = articlesData?.items || [];
  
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

  let filteredArticles = articles.filter((article) => {
    const matchesCategory = selectedCategories.length === 0 || 
      (article.categoryName && selectedCategories.includes(article.categoryName.toLowerCase()));
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    return matchesCategory && matchesSearch;
  });

  // Sort
  if (sortBy === "popular") {
    filteredArticles = [...filteredArticles].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else {
    filteredArticles = [...filteredArticles].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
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
              <span className="text-primary-foreground">Məqalələr</span>
            </nav>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
              Elmi Məqalələr
            </h1>
            <p className="text-lg text-primary-foreground/80">
              Ən son elmi tədqiqatlar, analitik məqalələr və akademik yazılar
            </p>
          </div>
        </div>
      </section>

      {/* Content with Sidebar */}
      <section className="py-10 lg:py-14 bg-secondary/30">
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

            {/* Articles Grid */}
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
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i} className="bg-card border-0 shadow-card">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-3">
                          <Skeleton className="h-6 w-24" />
                          <Skeleton className="h-10 w-10 rounded-full" />
                        </div>
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-3/4 mt-2" />
                      </CardHeader>
                      <CardContent className="pb-3">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full mt-2" />
                        <Skeleton className="h-4 w-2/3 mt-2" />
                      </CardContent>
                      <CardFooter className="pt-3 border-t border-border">
                        <Skeleton className="h-4 w-full" />
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">Məqalə tapılmadı</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredArticles.map((article, index) => (
                    <Card
                      key={article.id}
                      className="group bg-card border-0 shadow-card hover:shadow-card-hover transition-all duration-300 animate-slide-up overflow-hidden"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      {article.coverImageUrl && (
                        <div className="relative aspect-video overflow-hidden">
                          <img 
                            src={getMediaUrl(article.coverImageUrl)} 
                            alt={article.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-2">
                            <Badge variant="secondary" className="bg-background/90 text-foreground">
                              Məqalə
                            </Badge>
                            {article.categoryName && (
                              <Badge variant="secondary" className="bg-background/90 text-foreground">
                                {article.categoryName}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-3">
                          {!article.coverImageUrl && (
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">Məqalə</Badge>
                              {article.categoryName && (
                                <Badge variant="outline" className="text-xs">
                                  {article.categoryName}
                                </Badge>
                              )}
                            </div>
                          )}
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

export default Articles;