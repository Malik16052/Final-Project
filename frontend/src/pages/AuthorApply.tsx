import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, PenTool, Send, CheckCircle, Clock, XCircle } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { authorRequestService } from "@/services/authorRequestService";

const AuthorApply = () => {
  const { user, loading, isAuthor } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<'none' | 'pending' | 'approved' | 'rejected'>('none');

  const [expertise, setExpertise] = useState('');
  const [experience, setExperience] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [topics, setTopics] = useState('');
  const [motivation, setMotivation] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
      return;
    }

    if (!loading && user) {
      // If user already has author role, redirect directly to author dashboard
      if (isAuthor) {
        navigate('/author/dashboard');
        return;
      }

      // Otherwise, fetch latest request status
      // Note: if admin revoked author role, treat old 'approved' request as 'none' so user can re-apply
      (async () => {
        try {
          const request = await authorRequestService.getMyRequest();
          if (request?.status === 'pending' || request?.status === 'rejected') {
            setApplicationStatus(request.status);
          }
          // If request is 'approved' but user doesn't have author role,
          // it means admin revoked the role → show the form again (status = 'none')
        } catch (error) {
          // Request not found, status remains 'none'
        }
      })();
    }
  }, [user, loading, isAuthor, navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);

    const reason = [
      `İxtisas: ${expertise}`,
      `Mövzular: ${topics}`,
      motivation ? `Motivasiya: ${motivation}` : null,
    ].filter(Boolean).join("\n");

    try {
      await authorRequestService.apply({
        reason,
        experience,
        portfolioUrl: portfolioUrl || undefined,
      });

      toast({
        title: "Müraciət göndərildi",
        description: "Müraciətiniz yoxlanılır. Nəticə haqqında məlumatlandırılacaqsınız.",
      });

      setApplicationStatus('pending');
    } catch (error: any) {
      toast({
        title: "Xəta",
        description: error.message || "Müraciət göndərilə bilmədi",
        variant: "destructive",
      });
    }

    setIsSubmitting(false);
  };

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 text-center">
          <p>Yüklənir...</p>
        </div>
      </Layout>
    );
  }

  const renderStatus = () => {
    switch (applicationStatus) {
      case 'pending':
        return (
          <div className="max-w-lg mx-auto text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary text-foreground mb-6">
              <Clock className="h-10 w-10" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
              Müraciət Yoxlanılır
            </h2>
            <p className="text-muted-foreground mb-6">
              Müraciətiniz komandamız tərəfindən yoxlanılır.
              Bu proses 1-3 iş günü çəkə bilər.
            </p>
            <Button variant="outline" asChild>
              <Link to="/">Ana Səhifəyə Qayıt</Link>
            </Button>
          </div>
        );
      case 'approved':
        return (
          <div className="max-w-lg mx-auto text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary text-foreground mb-6">
              <CheckCircle className="h-10 w-10" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
              Siz Artıq Müəllifsiniz!
            </h2>
            <p className="text-muted-foreground mb-6">
              Müraciətiniz təsdiqlənib. İndi məzmun yaratmağa başlaya bilərsiniz.
            </p>
            <Button asChild>
              <Link to="/author/dashboard">Müəllif Panelinə Keç</Link>
            </Button>
          </div>
        );
      case 'rejected':
        return (
          <div className="max-w-lg mx-auto text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary text-foreground mb-6">
              <XCircle className="h-10 w-10" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
              Müraciət Rədd Edildi
            </h2>
            <p className="text-muted-foreground mb-6">
              Təəssüf ki, müraciətiniz bu dəfə qəbul olunmadı.
              Daha sonra yenidən cəhd edə bilərsiniz.
            </p>
            <Button variant="outline" asChild>
              <Link to="/">Ana Səhifəyə Qayıt</Link>
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-12 lg:py-16">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-primary-foreground/70 mb-6">
            <Link to="/" className="hover:text-primary-foreground">Ana Səhifə</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-primary-foreground">Müəllif Ol</span>
          </nav>
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <PenTool className="h-8 w-8 text-primary-foreground" />
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground">
                Müəllif Olmaq üçün Müraciət
              </h1>
            </div>
            <p className="text-lg text-primary-foreground/80">
              Biliyinizi paylaşın, cəmiyyətə töhfə verin.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4">
          {applicationStatus !== 'none' ? (
            renderStatus()
          ) : (
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="expertise">İxtisas Sahəniz *</Label>
                  <Input
                    id="expertise"
                    value={expertise}
                    onChange={(e) => setExpertise(e.target.value)}
                    placeholder="Məs: Proqramlaşdırma, Dizayn, Marketinq"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience">Təcrübəniz *</Label>
                  <Textarea
                    id="experience"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Sahənizdəki təcrübəniz haqqında yazın..."
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="samples">Nümunə İşlər (Portfolio linki)</Label>
                  <Input
                    id="samples"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topics">Hansı mövzularda yazmaq istəyirsiniz? *</Label>
                  <Textarea
                    id="topics"
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    placeholder="Yazmaq istədiyiniz mövzuları qeyd edin..."
                    rows={3}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="motivation">Niyə müəllif olmaq istəyirsiniz?</Label>
                  <Textarea
                    id="motivation"
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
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
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AuthorApply;
