import { Link } from "react-router-dom";
import { ChevronRight, Target, Users, Award, BookOpen } from "lucide-react";
import { Layout } from "@/components/layout/Layout";

const About = () => {
  const stats = [
    { label: "Aktiv İstifadəçi", value: "10,000+" },
    { label: "Məqalə", value: "500+" },
    { label: "Dərs Materialı", value: "200+" },
    { label: "Müəllif", value: "50+" },
  ];

  const values = [
    {
      icon: Target,
      title: "Missiyamız",
      description: "Keyfiyyətli təhsil məzmununu hər kəsə əlçatan etmək və bilik paylaşımını asanlaşdırmaq.",
    },
    {
      icon: Users,
      title: "Cəmiyyətimiz",
      description: "Müəlliflər, tədqiqatçılar və öyrənənlərdən ibarət böyük bir ailə yaratmaq.",
    },
    {
      icon: Award,
      title: "Keyfiyyət",
      description: "Hər bir məzmunun yüksək standartlara cavab verməsini təmin etmək.",
    },
    {
      icon: BookOpen,
      title: "Təhsil",
      description: "Müasir texnologiyalarla təhsili daha maraqlı və effektiv etmək.",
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
            <span className="text-primary-foreground">Haqqımızda</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Haqqımızda
            </h1>
            <p className="text-xl text-primary-foreground/80">
              RTXP - Rəqəmsal Tədris və Xəbər Platforması olaraq bilik paylaşımını 
              asanlaşdırır və keyfiyyətli məzmunu hər kəsə çatdırırıq.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-heading text-4xl md:text-5xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6">
              Hekayəmiz
            </h2>
            <div className="text-lg text-muted-foreground space-y-4">
              <p>
                RTXP 2024-cü ildə Azərbaycanda rəqəmsal təhsil sahəsindəki boşluğu doldurmaq 
                məqsədilə yaradılmışdır. Platformamız xəbərlər, elmi məqalələr və dərs 
                materiallarını bir araya gətirərək istifadəçilərə asan və keyfiyyətli 
                məzmun təqdim edir.
              </p>
              <p>
                Biz inanırıq ki, bilik paylaşımı cəmiyyətin inkişafının əsasını təşkil edir. 
                Bu səbəbdən, müəlliflərimizin yaratdığı dəyərli məzmunu geniş auditoriyaya 
                çatdırmaq üçün müasir texnologiyalardan istifadə edirik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-12">
            Dəyərlərimiz
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div key={value.title} className="bg-background rounded-2xl p-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-primary/10 text-primary mb-4">
                  <value.icon className="h-8 w-8" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-foreground mb-3">
                  {value.title}
                </h3>
                <p className="text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
