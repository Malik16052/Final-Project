import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Mail, Phone, MapPin, Send } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const Contact = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    toast({
      title: "Mesajınız göndərildi",
      description: "Ən qısa zamanda sizinlə əlaqə saxlayacağıq.",
    });
    
    setIsSubmitting(false);
    (e.target as HTMLFormElement).reset();
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "E-poçt",
      value: "info@rtxp.az",
      href: "mailto:info@rtxp.az",
    },
    {
      icon: Phone,
      title: "Telefon",
      value: "+994 12 000 00 00",
      href: "tel:+994120000000",
    },
    {
      icon: MapPin,
      title: "Ünvan",
      value: "Bakı, Azərbaycan",
      href: "#",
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
            <span className="text-primary-foreground">Əlaqə</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Bizimlə Əlaqə
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Suallarınız, təklifləriniz və ya əməkdaşlıq üçün bizimlə əlaqə saxlayın.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="bg-muted/30 rounded-2xl p-8">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
                Mesaj Göndərin
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Ad Soyad</Label>
                    <Input id="name" placeholder="Adınızı daxil edin" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-poçt</Label>
                    <Input id="email" type="email" placeholder="E-poçt ünvanınız" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Mövzu</Label>
                  <Input id="subject" placeholder="Mesajınızın mövzusu" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Mesaj</Label>
                  <Textarea 
                    id="message" 
                    placeholder="Mesajınızı yazın..." 
                    rows={5} 
                    required 
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    "Göndərilir..."
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Göndər
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="space-y-8">
              <div>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
                  Əlaqə Məlumatları
                </h2>
                <div className="space-y-6">
                  {contactInfo.map((info) => (
                    <a
                      key={info.title}
                      href={info.href}
                      className="flex items-start gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary shrink-0">
                        <info.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{info.title}</div>
                        <div className="text-muted-foreground">{info.value}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Working Hours */}
              <div className="bg-muted/30 rounded-2xl p-6">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-4">
                  İş Saatları
                </h3>
                <div className="space-y-2 text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Bazar ertəsi - Cümə</span>
                    <span>09:00 - 18:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Şənbə</span>
                    <span>10:00 - 14:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bazar</span>
                    <span>Bağlı</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
