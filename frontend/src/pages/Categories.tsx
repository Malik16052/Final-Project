import { Link } from "react-router-dom";
import { ChevronRight, BookOpen, Newspaper, Video, Code, Palette, TrendingUp, Globe, Heart, Calculator } from "lucide-react";
import { Layout } from "@/components/layout/Layout";

const Categories = () => {
  const categories = [
    {
      icon: Code,
      name: "Proqramlaşdırma",
      slug: "programming",
      description: "Proqramlaşdırma dilləri, framework-lər və software development",
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      icon: Palette,
      name: "Dizayn",
      slug: "design",
      description: "UI/UX dizayn, qrafik dizayn və vizual sənət",
      color: "bg-pink-500/10 text-pink-600",
    },
    {
      icon: TrendingUp,
      name: "Marketinq",
      slug: "marketing",
      description: "Rəqəmsal marketinq, SEO və sosial media",
      color: "bg-green-500/10 text-green-600",
    },
    {
      icon: Globe,
      name: "Biznes",
      slug: "business",
      description: "Sahibkarlıq, idarəetmə və maliyyə",
      color: "bg-orange-500/10 text-orange-600",
    },
    {
      icon: Heart,
      name: "Şəxsi İnkişaf",
      slug: "personal-development",
      description: "Motivasiya, liderlik və soft skills",
      color: "bg-red-500/10 text-red-600",
    },
    {
      icon: Calculator,
      name: "Elm",
      slug: "science",
      description: "Riyaziyyat, fizika və təbiət elmləri",
      color: "bg-cyan-500/10 text-cyan-600",
    },
    {
      icon: BookOpen,
      name: "Ümumi",
      slug: "general",
      description: "Ümumi biliklər və digər mövzular",
      color: "bg-gray-500/10 text-gray-600",
    },
  ];

  const contentTypes = [
    {
      icon: Newspaper,
      name: "Xəbərlər",
      description: "Ən son xəbərlər və yeniliklər",
      href: "/news",
      count: "200+",
    },
    {
      icon: BookOpen,
      name: "Məqalələr",
      description: "Dərin analiz və ekspert yazıları",
      href: "/articles",
      count: "350+",
    },
    {
      icon: Video,
      name: "Dərs Materialları",
      description: "Video dərslər və təlim materialları",
      href: "/courses",
      count: "100+",
    },
  ];

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">Kateqoriyalar</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Kateqoriyalar
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Maraqlandığınız sahə üzrə məzmun kəşf edin.
            </p>
          </div>
        </div>
      </section>

      {/* Content Types */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">
            Məzmun Növləri
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {contentTypes.map((type) => (
              <Link
                key={type.name}
                to={type.href}
                className="bg-background rounded-2xl p-6 hover:shadow-lg transition-shadow group"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <type.icon className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-foreground">
                      {type.name}
                    </h3>
                    <p className="text-muted-foreground text-sm">{type.description}</p>
                  </div>
                </div>
                <div className="mt-4 text-right">
                  <span className="text-2xl font-bold text-primary">{type.count}</span>
                  <span className="text-muted-foreground text-sm ml-1">məzmun</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl font-bold text-foreground text-center mb-12">
            Mövzu Kateqoriyaları
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/categories/${category.slug}`}
                className="bg-muted/30 rounded-2xl p-6 hover:bg-muted/50 transition-colors group"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl ${category.color} mb-4`}>
                  <category.icon className="h-7 w-7" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Categories;
