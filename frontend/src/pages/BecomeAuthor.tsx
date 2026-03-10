import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, PenTool, Users, TrendingUp, Award, Send } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const BecomeAuthor = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const benefits = [
    {
      icon: PenTool,
      title: "Məzmun Paylaşın",
      description: "Öz məqalələrinizi, xəbərlərinizi və dərs materiallarınızı geniş auditoriya ilə paylaşın.",
    },
    {
      icon: Users,
      title: "Auditoriya Qurun",
      description: "Minlərlə oxucuya çatın və öz izləyici kütlənizi formalaşdırın.",
    },
    {
      icon: TrendingUp,
      title: "Statistika İzləyin",
      description: "Məzmununuzun performansını real vaxtda izləyin və analiz edin.",
    },
    {
      icon: Award,
      title: "Tanınma Qazanın",
      description: "Sahənizdə ekspert kimi tanının və peşəkar şəbəkənizi genişləndirin.",
    },
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    toast({
      title: "Müraciətiniz qəbul edildi",
      description: "Ən qısa zamanda sizinlə əlaqə saxlayacağıq.",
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
            <span className="text-primary-foreground">Müəllif olmaq</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Müəllif Olun
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Biliyinizi paylaşın, auditoriya qurun və sahənizdə tanınma qazanın.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl font-bold text-foreground text-center mb-12">
            Niyə Müəllif Olmalısınız?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-primary/10 text-primary mb-4">
                  <benefit.icon className="h-8 w-8" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-foreground mb-3">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-heading text-3xl font-bold text-foreground text-center mb-4">
              Müraciət Edin
            </h2>
            <p className="text-muted-foreground text-center mb-8">
              Formu doldurun, komandamız müraciətinizi yoxlayacaq.
            </p>
            
            <form onSubmit={handleSubmit} className="bg-background rounded-2xl p-8 space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Ad Soyad *</Label>
                  <Input id="name" placeholder="Adınızı daxil edin" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-poçt *</Label>
                  <Input id="email" type="email" placeholder="E-poçt ünvanınız" required />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="expertise">İxtisas Sahəniz *</Label>
                <Input id="expertise" placeholder="Məs: Proqramlaşdırma, Dizayn, Marketinq" required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="experience">Təcrübəniz</Label>
                <Textarea 
                  id="experience" 
                  placeholder="Sahənizdəki təcrübəniz haqqında qısaca yazın..."
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="samples">Nümunə İşlər (Link)</Label>
                <Input id="samples" placeholder="Portfolio, blog və ya nümunə işlərinizin linki" />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="motivation">Niyə müəllif olmaq istəyirsiniz?</Label>
                <Textarea 
                  id="motivation" 
                  placeholder="Motivasiyanızı bizə bildirin..."
                  rows={3}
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

export default BecomeAuthor;
