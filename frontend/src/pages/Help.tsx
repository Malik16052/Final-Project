import { Link } from "react-router-dom";
import { ChevronRight, Search, BookOpen, FileText, Video, MessageCircle, Mail, Phone } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const Help = () => {
  const categories = [
    {
      icon: BookOpen,
      title: "Başlanğıc",
      description: "Platformadan istifadəyə necə başlamaq olar",
      links: [
        { name: "Qeydiyyat", href: "/faq" },
        { name: "Profil yaratmaq", href: "/faq" },
        { name: "İlk addımlar", href: "/faq" },
      ],
    },
    {
      icon: FileText,
      title: "Məzmun",
      description: "Məqalə, xəbər və materiallarla iş",
      links: [
        { name: "Məqalə oxumaq", href: "/faq" },
        { name: "Material yükləmək", href: "/faq" },
        { name: "Axtarış etmək", href: "/faq" },
      ],
    },
    {
      icon: Video,
      title: "Dərs Materialları",
      description: "Video və dərs materialları haqqında",
      links: [
        { name: "Video izləmək", href: "/faq" },
        { name: "Offline rejim", href: "/faq" },
        { name: "Sertifikatlar", href: "/faq" },
      ],
    },
    {
      icon: MessageCircle,
      title: "Hesab və Təhlükəsizlik",
      description: "Hesab parametrləri və təhlükəsizlik",
      links: [
        { name: "Şifrə dəyişmək", href: "/faq" },
        { name: "Hesabı silmək", href: "/faq" },
        { name: "İki faktorlu doğrulama", href: "/faq" },
      ],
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
            <span className="text-primary-foreground">Yardım Mərkəzi</span>
          </nav>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Yardım Mərkəzi
            </h1>
            <p className="text-xl text-primary-foreground/80 mb-8">
              Sizə necə kömək edə bilərik?
            </p>
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Sual axtarın..." 
                className="pl-12 h-14 text-lg bg-background border-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            {categories.map((category) => (
              <div key={category.title} className="bg-muted/30 rounded-2xl p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary shrink-0">
                    <category.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-foreground">
                      {category.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {category.description}
                    </p>
                  </div>
                </div>
                <ul className="space-y-2 ml-16">
                  {category.links.map((link) => (
                    <li key={link.name}>
                      <Link 
                        to={link.href}
                        className="text-primary hover:underline"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-4">
              Hələ də kömək lazımdır?
            </h2>
            <p className="text-muted-foreground mb-8">
              Dəstək komandamız sizə kömək etməyə hazırdır.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button size="lg" className="w-full sm:w-auto">
                  <Mail className="h-5 w-5 mr-2" />
                  E-poçt göndər
                </Button>
              </Link>
              <a href="tel:+994120000000">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <Phone className="h-5 w-5 mr-2" />
                  Zəng et
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Help;
