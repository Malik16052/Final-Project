import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Clock, User, ChevronRight, GraduationCap } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { lessonsService } from "@/services/lessonsService";
import { categoriesService } from "@/services/categoriesService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const typeOptions = [
  { id: "video", label: "Video Dərslər" },
  { id: "pdf", label: "PDF Materiallar" },
  { id: "interactive", label: "İnteraktiv" },
];

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString('az-AZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const ITEMS_PER_PAGE = 6;

const Courses = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const { data: coursesData, isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      return await lessonsService.getPublished(1, 1000);
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesService.getActive(),
  });

  const courses = coursesData?.items || [];
  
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

  const handleTypeChange = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedTypes([...selectedTypes, optionId]);
    } else {
      setSelectedTypes(selectedTypes.filter(id => id !== optionId));
    }
  };

  let filteredCourses = courses.filter((course) => {
    const matchesCategory = selectedCategories.length === 0 || 
      (course.categoryName && selectedCategories.includes(course.categoryName.toLowerCase()));
    const matchesType = selectedTypes.length === 0;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (course.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    return matchesCategory && matchesType && matchesSearch;
  });

  // Sort
  if (sortBy === "popular") {
    filteredCourses = [...filteredCourses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else {
    filteredCourses = [...filteredCourses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const visibleCourses = filteredCourses.slice(0, visibleCount);
  const hasMore = visibleCount < filteredCourses.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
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
              <span className="text-primary-foreground">Dərs Materialları</span>
            </nav>
            <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
              Dərs Materialları
            </h1>
            <p className="text-lg text-primary-foreground/80">
              Video dərslər, PDF materiallar və interaktiv öyrənmə resursları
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
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="font-heading font-semibold text-foreground mb-6">Filtrlər</h3>
                
                <div className="space-y-6">
                  {/* Material Tipi */}
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Material Tipi</h4>
                    <div className="space-y-3">
                      {typeOptions.map((option) => (
                        <div key={option.id} className="flex items-center gap-3">
                          <Checkbox
                            id={option.id}
                            checked={selectedTypes.includes(option.id)}
                            onCheckedChange={(checked) => handleTypeChange(option.id, checked as boolean)}
                          />
                          <Label
                            htmlFor={option.id}
                            className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                          >
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Kateqoriyalar */}
                  <div>
                    <h4 className="font-medium text-foreground mb-3">Kateqoriyalar</h4>
                    <div className="space-y-3">
                      {categoryOptions.map((option) => (
                        <div key={option.id} className="flex items-center gap-3">
                          <Checkbox
                            id={option.id}
                            checked={selectedCategories.includes(option.id)}
                            onCheckedChange={(checked) => handleCategoryChange(option.id, checked as boolean)}
                          />
                          <Label
                            htmlFor={option.id}
                            className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                          >
                            {option.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Clear All Button */}
                  <Button
                    variant="ghost"
                    className="w-full text-muted-foreground hover:text-foreground mt-4"
                    onClick={() => {
                      setSelectedTypes([]);
                      setSelectedCategories([]);
                      setSearchQuery("");
                    }}
                    disabled={selectedTypes.length === 0 && selectedCategories.length === 0 && searchQuery === ""}
                  >
                    Filtrləri Təmizlə
                  </Button>
                </div>
              </div>
            </aside>

            {/* Courses Grid */}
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
              ) : filteredCourses.length === 0 ? (
                <div className="text-center py-12">
                  <GraduationCap className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">Material tapılmadı</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {visibleCourses.map((course, index) => {
                    return (
                      <Link
                        key={course.id}
                        to={`/courses/${course.slug}`}
                        className="group rounded-2xl overflow-hidden bg-card shadow-card hover:shadow-card-hover transition-all duration-300 animate-slide-up"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        {/* Image */}
                        <div className="relative aspect-video overflow-hidden">
                          <img
                            src={getMediaUrl(course.coverImageUrl) || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop"}
                            alt={course.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/10 transition-colors" />
                          <div className="absolute top-3 left-3 flex items-center gap-2">
                            <Badge className="bg-primary text-primary-foreground">
                              Dərs
                            </Badge>
                            {course.categoryName && (
                              <Badge variant="secondary" className="bg-background/90 text-foreground">
                                {course.categoryName}
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-5">
                          <h3 className="font-heading font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                            {course.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {course.excerpt}
                          </p>

                          {/* Author */}
                          <div className="flex items-center gap-2 mb-4">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                            <span className="text-sm font-medium text-foreground">{course.authorName}</span>
                          </div>

                          {/* Stats */}
                          <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {formatDate(course.createdAt)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Load More */}
              {!isLoading && hasMore && (
                <div className="text-center mt-10">
                  <Button variant="outline" size="lg" onClick={handleLoadMore}>
                    Daha çox yüklə ({filteredCourses.length - visibleCount} material qalıb)
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Courses;
