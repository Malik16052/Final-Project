import { Link } from "react-router-dom";
import { ArrowRight, PlayCircle, FileText, Download, Clock, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { lessonsService } from "@/services/lessonsService";
import { getMediaUrl } from "@/lib/utils/mediaUrl";

const typeIcons = {
  video: PlayCircle,
  pdf: FileText,
  interactive: PlayCircle,
};

const typeLabels = {
  video: "Video",
  pdf: "PDF",
  interactive: "İnteraktiv",
};

export const CoursesSection = () => {
  const { data: coursesData, isLoading } = useQuery({
    queryKey: ['courses-home'],
    queryFn: async () => {
      const result = await lessonsService.getPublished(1, 4);
      return result.items;
    }
  });

  const courses = coursesData || [];
  return (
    <section className="py-16 lg:py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
              Dərs Materialları
            </h2>
            <p className="text-muted-foreground">
              Video, PDF və interaktiv öyrənmə resursları
            </p>
          </div>
          <Link to="/courses">
            <Button variant="outline" className="gap-2">
              Bütün Materiallar
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Courses Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-card shadow-card">
                <Skeleton className="aspect-video w-full" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Dərs materialı tapılmadı</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course, index) => {
              // Default type to video if not specified
              const courseType = 'video' as keyof typeof typeIcons;
              const TypeIcon = typeIcons[courseType];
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
                      src={getMediaUrl(course.coverImageUrl) || "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600&h=400&fit=crop"}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/10 transition-colors" />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-primary text-primary-foreground">
                        <TypeIcon className="h-3 w-3 mr-1" />
                        {typeLabels[courseType]}
                      </Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="font-heading font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    {course.excerpt && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {course.excerpt}
                      </p>
                    )}

                    {/* Instructor */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm font-medium text-foreground">{course.authorName || 'Müəllif'}</span>
                    </div>

                    {/* Stats - Backend'de bu alanlar yok, placeholder gösteriyoruz */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        Dərs
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Material
                      </span>
                      <span className="flex items-center gap-1">
                        <Download className="h-3.5 w-3.5" />
                        —
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
