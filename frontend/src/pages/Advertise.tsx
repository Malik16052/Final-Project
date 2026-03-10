import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Eye, Users, TrendingUp, Target, Send } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const Advertise = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stats = [
    { icon: Eye, value: "500K+", label: "Aylıq Baxış" },
    { icon: Users, value: "50K+", label: "Aktiv İstifadəçi" },
    { icon: TrendingUp, value: "80%", label: "Məqsədli Auditoriya" },
    { icon: Target, value: "25-45", label: "Yaş Aralığı" },
  ];

  const adFormats = [
    {
      title: "Banner Reklam",
      description: "Səhifələrdə göstərilən standart banner reklamlar",
      price: "500 AZN-dən",
    },
    {
      title: "Sponsorlu Məzmun",
      description: "Brendiniz üçün hazırlanmış xüsusi məqalələr",
      price: "1000 AZN-dən",
    },
    {
      title: "Newsletter Reklam",
      description: "E-poçt bülletenimizdə reklam yerləşdirmə",
      price: "300 AZN-dən",
    },
    {
      title: "Xüsusi Kampaniya",
      description: "Brendiniz üçün fərdi reklam strategiyası",
      price: "Müzakirə ilə",
    },
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    toast({
      title: "Müraciətiniz qəbul edildi",
      description: "Reklam komandamız sizinlə əlaqə saxlayacaq.",
    });
    
    setIsSubmitting(false);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">Reklam</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Reklam Fürsətləri
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Brendinizi minlərlə məqsədli istifadəçiyə çatdırın.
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
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-3">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ad Formats */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl font-bold text-foreground text-center mb-12">
            Reklam Formatları
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {adFormats.map((format) => (
              <div key={format.title} className="bg-muted/30 rounded-2xl p-6">
                <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
                  {format.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {format.description}
                </p>
                <div className="text-primary font-semibold">{format.price}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-heading text-3xl font-bold text-foreground text-center mb-4">
              Əlaqə Saxlayın
            </h2>
            <p className="text-muted-foreground text-center mb-8">
              Reklam fürsətləri haqqında ətraflı məlumat alın.
            </p>
            
            <form onSubmit={handleSubmit} className="bg-background rounded-2xl p-8 space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company">Şirkət Adı *</Label>
                  <Input id="company" placeholder="Şirkətinizin adı" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Əlaqədar Şəxs *</Label>
                  <Input id="name" placeholder="Ad Soyad" required />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-poçt *</Label>
                  <Input id="email" type="email" placeholder="E-poçt ünvanınız" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon</Label>
                  <Input id="phone" placeholder="+994 XX XXX XX XX" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="budget">Təxmini Büdcə</Label>
                <Input id="budget" placeholder="Məs: 1000-5000 AZN" />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Mesaj</Label>
                <Textarea 
                  id="message" 
                  placeholder="Reklam kampaniyanız haqqında ətraflı yazın..."
                  rows={4}
                />
              </div>
              
              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                  "Göndərilir..."
                ) : (
                  <>
                    <Send className="h-5 w-5 mr-2" />
                    Müraciət Göndər
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Advertise;
