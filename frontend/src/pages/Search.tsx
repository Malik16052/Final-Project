import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, ChevronRight, Filter } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { articlesService } from "@/services/articlesService";
import { newsService } from "@/services/newsService";
import { lessonsService } from "@/services/lessonsService";
import { categoriesService } from "@/services/categoriesService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

type SearchResult = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  type: 'article' | 'news' | 'course';
  coverImageUrl?: string;
  categoryName?: string;
};

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState('all');
  const [activeCategory, setActiveCategory] = useState('Hamısı');
  const [sortBy, setSortBy] = useState('popular');

  // Fetch categories from backend
  const { data: categoriesData = [] } = useQuery({
    queryKey: ['search-categories'],
    queryFn: () => categoriesService.getActive(),
  });

  const categories = ['Hamısı', ...categoriesData.map(cat => cat.name)];

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['search', initialQuery, activeCategory],
    queryFn: async () => {
      const searchTerm = initialQuery.toLowerCase().trim();

      // Fetch all articles, news, and lessons
      const [articlesData, newsData, lessonsData] = await Promise.all([
        articlesService.getPublished(1, 1000),
        newsService.getPublished(1, 1000),
        lessonsService.getPublished(1, 1000),
      ]);

      // Filter by search term if provided
      let articles = articlesData.items;
      let news = newsData.items;
      let lessons = lessonsData.items;

      if (searchTerm) {
        articles = articles.filter(a => 
          a.title.toLowerCase().includes(searchTerm) || 
          a.excerpt?.toLowerCase().includes(searchTerm) ||
          a.content?.toLowerCase().includes(searchTerm)
        );
        news = news.filter(n => 
          n.title.toLowerCase().includes(searchTerm) || 
          n.excerpt?.toLowerCase().includes(searchTerm) ||
          n.content?.toLowerCase().includes(searchTerm)
        );
        lessons = lessons.filter(l => 
          l.title.toLowerCase().includes(searchTerm) || 
          l.excerpt?.toLowerCase().includes(searchTerm) ||
          l.content?.toLowerCase().includes(searchTerm)
        );
      }

      // Filter by category if selected
      if (activeCategory !== 'Hamısı') {
        const categoryNameLower = activeCategory.toLowerCase().trim();
        articles = articles.filter(a => 
          a.categoryName && a.categoryName.toLowerCase().trim() === categoryNameLower
        );
        news = news.filter(n => 
          n.categoryName && n.categoryName.toLowerCase().trim() === categoryNameLower
        );
        lessons = lessons.filter(l => 
          l.categoryName && l.categoryName.toLowerCase().trim() === categoryNameLower
        );
      }

      const combined: SearchResult[] = [
        ...articles.map(a => ({ 
          id: a.id, 
          slug: a.slug, 
          title: a.title, 
          excerpt: a.excerpt, 
          type: 'article' as const,
          coverImageUrl: a.coverImageUrl,
          categoryName: a.categoryName,
        })),
        ...news.map(n => ({ 
          id: n.id, 
          slug: n.slug, 
          title: n.title, 
          excerpt: n.excerpt, 
          type: 'news' as const,
          coverImageUrl: n.coverImageUrl,
          categoryName: n.categoryName,
        })),
        ...lessons.map(l => ({ 
          id: l.id, 
          slug: l.slug, 
          title: l.title, 
          excerpt: l.excerpt, 
          type: 'course' as const,
          coverImageUrl: l.coverImageUrl,
          categoryName: l.categoryName,
        })),
      ];

      return combined;
    },
    enabled: true, // Always enabled to show results even without search query
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery });
    } else {
      // Clear search params if input is empty
      setSearchParams({});
    }
  };

  // Sync searchQuery with URL params only on mount or when URL changes externally
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Handle input clear
  const handleClear = () => {
    setSearchQuery('');
    setSearchParams({});
  };

  // Filter by type (category filtering is already done in query)
  let filteredResults = activeType === 'all' 
    ? results 
    : results.filter(r => r.type === activeType);

  // Sort results
  if (sortBy === 'popular') {
    filteredResults = [...filteredResults].sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === 'newest') {
    // Already sorted by default
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'article': return 'Məqalə';
      case 'news': return 'Xəbər';
      case 'course': return 'Dərs';
      default: return type;
    }
  };

  const getTypeLink = (item: SearchResult) => {
    switch (item.type) {
      case 'article': return `/articles/${item.slug}`;
      case 'news': return `/news/${item.slug}`;
      case 'course': return `/courses/${item.slug}`;
      default: return '/';
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">Axtarış</span>
          </nav>
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
              Axtarış
            </h1>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="py-4 border-b border-border bg-card">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Search Input */}
            <form onSubmit={handleSearch} className="relative flex-shrink-0 w-full sm:w-48">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    handleClear();
                  }
                }}
                placeholder="Material axtar..."
                className="pl-10 pr-10 h-10 bg-background"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Təmizlə"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
            </form>

            {/* Category Tabs - Scrollable */}
            <div className="flex-1 min-w-0 w-full sm:w-auto">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex-shrink-0 ${
                      activeCategory === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Type Filter & Sort */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={activeType} onValueChange={setActiveType}>
                  <SelectTrigger className="w-[120px] h-10 bg-background">
                    <SelectValue placeholder="Tip" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Hamısı</SelectItem>
                    <SelectItem value="article">Məqalələr</SelectItem>
                    <SelectItem value="news">Xəbərlər</SelectItem>
                    <SelectItem value="course">Dərslər</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[120px] h-10 bg-background">
                  <SelectValue placeholder="Sırala" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Populyar</SelectItem>
                  <SelectItem value="newest">Ən yeni</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          {(initialQuery || activeCategory !== 'Hamısı') && (
            <div className="mb-8">
              <p className="text-muted-foreground">
                {initialQuery ? (
                  <>
                    <strong className="text-foreground">"{initialQuery}"</strong> üçün {filteredResults.length} nəticə tapıldı
                  </>
                ) : (
                  <>
                    <strong className="text-foreground">"{activeCategory}"</strong> kateqoriyasında {filteredResults.length} nəticə tapıldı
                  </>
                )}
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-card">
                  <Skeleton className="w-32 h-24 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="text-center py-16">
              <SearchIcon className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {initialQuery || activeCategory !== 'Hamısı' ? 'Nəticə tapılmadı' : 'Axtarış edin'}
              </h3>
              <p className="text-muted-foreground">
                {initialQuery || activeCategory !== 'Hamısı'
                  ? 'Başqa açar sözlər və ya kateqoriya ilə yenidən cəhd edin.'
                  : 'Xəbər, məqalə və ya dərs materialı axtarmaq üçün yuxarıdakı axtarış sahəsindən və ya kateqoriya seçimindən istifadə edin.'}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredResults.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  to={getTypeLink(item)}
                  className="flex flex-col rounded-xl bg-card hover:bg-muted/50 transition-colors group overflow-hidden border border-border"
                >
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={getMediaUrl(item.coverImageUrl) || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=200&fit=crop"}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary">{getTypeLabel(item.type)}</Badge>
                    </div>
                    <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    {item.excerpt && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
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
    </Layout>
  );
};

export default Search;
