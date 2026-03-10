import { Link } from "react-router-dom";
import { 
  Code,
  FlaskConical, 
  GraduationCap, 
  Heart, 
  TrendingUp, 
  Globe,
  Palette,
  Scale
} from "lucide-react";

const categories = [
  {
    name: "Proqramlaşdırma",
    icon: Code,
    count: 245,
    color: "bg-blue-500/10 text-blue-600",
    href: "/categories/programming",
  },
  {
    name: "Elm",
    icon: FlaskConical,
    count: 189,
    color: "bg-purple-500/10 text-purple-600",
    href: "/categories/science",
  },
  {
    name: "Təhsil",
    icon: GraduationCap,
    count: 312,
    color: "bg-green-500/10 text-green-600",
    href: "/categories/education",
  },
  {
    name: "Sağlamlıq",
    icon: Heart,
    count: 156,
    color: "bg-red-500/10 text-red-600",
    href: "/categories/health",
  },
  {
    name: "İqtisadiyyat",
    icon: TrendingUp,
    count: 198,
    color: "bg-amber-500/10 text-amber-600",
    href: "/categories/economics",
  },
  {
    name: "Beynəlxalq",
    icon: Globe,
    count: 134,
    color: "bg-cyan-500/10 text-cyan-600",
    href: "/categories/international",
  },
  {
    name: "İncəsənət",
    icon: Palette,
    count: 98,
    color: "bg-pink-500/10 text-pink-600",
    href: "/categories/art",
  },
  {
    name: "Hüquq",
    icon: Scale,
    count: 87,
    color: "bg-slate-500/10 text-slate-600",
    href: "/categories/law",
  },
];

export const CategoriesSection = () => {
  return (
    <section className="py-16 lg:py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-3">
            Kateqoriyalar
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Maraqlandığınız sahəni seçin və müvafiq məzmunları kəşf edin
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              to={category.href}
              className="group p-5 rounded-xl bg-card shadow-card hover:shadow-card-hover transition-all duration-300 animate-scale-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${category.color} mb-4 transition-transform group-hover:scale-110`}>
                <category.icon className="h-6 w-6" />
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                {category.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {category.count} material
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
