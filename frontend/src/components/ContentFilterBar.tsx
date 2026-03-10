import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContentFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  categories: string[];
  sortBy: string;
  onSortChange: (value: string) => void;
  contentType?: string;
  onContentTypeChange?: (value: string) => void;
  showContentTypeFilter?: boolean;
  searchPlaceholder?: string;
}

export const ContentFilterBar = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  sortBy,
  onSortChange,
  contentType = "all",
  onContentTypeChange,
  showContentTypeFilter = false,
  searchPlaceholder = "Axtar...",
}: ContentFilterBarProps) => {
  return (
    <section className="py-4 bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search Input */}
          <div className="relative flex-shrink-0 w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-10 w-full sm:w-48 h-10 bg-background"
            />
          </div>

          {/* Category Tabs - Scrollable */}
          <div className="flex-1 overflow-x-auto scrollbar-hide">
            <div className="flex items-center gap-2 pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Content Type Filter */}
          {showContentTypeFilter && onContentTypeChange && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={contentType} onValueChange={onContentTypeChange}>
                <SelectTrigger className="w-[140px] bg-background">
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
          )}

          {/* Sort */}
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger className="w-[130px] bg-background">
              <SelectValue placeholder="Sırala" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Ən yeni</SelectItem>
              <SelectItem value="popular">Populyar</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  );
};
