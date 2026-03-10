import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const CTASection = () => {
  const navigate = useNavigate();
  return (
    <section className="py-16 lg:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="relative rounded-3xl gradient-hero overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>

          <div className="relative z-10 px-6 py-12 md:px-12 md:py-16 lg:py-20">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6">
                <Sparkles className="h-4 w-4 text-accent" />
                <span className="text-sm text-primary-foreground/90">Pulsuz qeydiyyatdan keçin</span>
              </div>

              <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6">
                Biliyinizi artırın, karyeranızı inkişaf etdirin
              </h2>

              <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
                Minlərlə məqalə, video dərs və interaktiv materiala pulsuz çıxış əldə edin.
                Müəllif olaraq öz məzmunlarınızı da paylaşa bilərsiniz.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button 
                  size="xl" 
                  variant="hero" 
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/auth?mode=register')}
                >
                  Qeydiyyatdan keç
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
                <Button 
                  size="xl" 
                  variant="heroOutline" 
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/about')}
                >
                  Daha çox öyrən
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
