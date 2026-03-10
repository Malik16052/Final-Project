import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";

const Privacy = () => {
  const sections = [
    {
      title: "1. Giriş",
      content: `Bu Gizlilik Siyasəti RTXP (Rəqəmsal Tədris və Xəbər Platforması) tərəfindən toplanan, istifadə edilən və qorunan şəxsi məlumatlar haqqında məlumat verir.

Platformamızdan istifadə etməklə siz bu siyasətdə təsvir edilən məlumat toplama və istifadə təcrübələrini qəbul etmiş olursunuz.`,
    },
    {
      title: "2. Topladığımız Məlumatlar",
      content: `Biz aşağıdakı növ məlumatları toplaya bilərik:

• Şəxsi məlumatlar: Ad, e-poçt ünvanı, telefon nömrəsi
• Hesab məlumatları: İstifadəçi adı, şifrə (şifrələnmiş formada)
• Profil məlumatları: Şəkil, bio, ixtisas sahəsi
• İstifadə məlumatları: Ziyarət edilən səhifələr, klikləmələr, axtarış sorğuları
• Texniki məlumatlar: IP ünvanı, brauzer növü, cihaz məlumatları`,
    },
    {
      title: "3. Məlumatların İstifadəsi",
      content: `Topladığımız məlumatları aşağıdakı məqsədlər üçün istifadə edirik:

• Hesabınızı yaratmaq və idarə etmək
• Xidmətlərimizi təqdim etmək və təkmilləşdirmək
• Sizinlə əlaqə saxlamaq
• Fərdiləşdirilmiş məzmun təqdim etmək
• Platformanın təhlükəsizliyini təmin etmək
• Qanuni öhdəliklərimizi yerinə yetirmək`,
    },
    {
      title: "4. Məlumatların Paylaşılması",
      content: `Şəxsi məlumatlarınızı üçüncü tərəflərə satmırıq. Məlumatlar yalnız aşağıdakı hallarda paylaşıla bilər:

• Sizin razılığınızla
• Xidmət təminatçıları ilə (hosting, analitika)
• Qanuni tələblərə əməl etmək üçün
• Hüquqlarımızı və ya mülkiyyətimizi qorumaq üçün
• Birləşmə və ya satınalma hallarında`,
    },
    {
      title: "5. Məlumatların Qorunması",
      content: `Şəxsi məlumatlarınızın təhlükəsizliyini təmin etmək üçün müxtəlif texniki və təşkilati tədbirlər tətbiq edirik:

• SSL/TLS şifrələmə
• Məlumatların şifrələnmiş saxlanması
• Müntəzəm təhlükəsizlik yoxlamaları
• Məhdudlaşdırılmış işçi girişi
• Firewall və intrusion detection sistemləri`,
    },
    {
      title: "6. Kukilər (Cookies)",
      content: `Platformamız istifadəçi təcrübəsini yaxşılaşdırmaq üçün kukilərdən istifadə edir:

• Zəruri kukilər: Platformanın işləməsi üçün tələb olunur
• Analitik kukilər: İstifadə statistikasını toplamaq üçün
• Funksional kukilər: Tercihlərinizi yadda saxlamaq üçün

Brauzer parametrlərinizdən kukiləri idarə edə və ya silə bilərsiniz.`,
    },
    {
      title: "7. Hüquqlarınız",
      content: `Şəxsi məlumatlarınızla bağlı aşağıdakı hüquqlara maliksiniz:

• Məlumatlarınıza giriş hüququ
• Məlumatların düzəldilməsi hüququ
• Məlumatların silinməsi hüququ
• Məlumat emalına etiraz hüququ
• Məlumat daşınması hüququ

Bu hüquqlardan istifadə etmək üçün bizimlə əlaqə saxlayın.`,
    },
    {
      title: "8. Uşaqların Gizliliyi",
      content: `Platformamız 13 yaşından kiçik uşaqlar üçün nəzərdə tutulmayıb. Biz bilərək 13 yaşından kiçik uşaqlardan şəxsi məlumat toplamırıq. Belə məlumatların toplandığını aşkar etsək, dərhal siləcəyik.`,
    },
    {
      title: "9. Dəyişikliklər",
      content: `Bu Gizlilik Siyasəti vaxtaşırı yenilənə bilər. Əhəmiyyətli dəyişikliklər haqqında sizi xəbərdar edəcəyik. Dəyişikliklərdən sonra platformadan istifadəyə davam etmək yeni siyasətin qəbul edilməsi deməkdir.

Son yenilənmə tarixi: 1 Yanvar 2024`,
    },
    {
      title: "10. Əlaqə",
      content: `Gizlilik siyasətimizlə bağlı suallarınız varsa, bizimlə əlaqə saxlayın:

E-poçt: privacy@rtxp.az
Ünvan: Bakı, Azərbaycan`,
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
            <span className="text-primary-foreground">Gizlilik Siyasəti</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Gizlilik Siyasəti
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Şəxsi məlumatlarınızın necə toplandığı və istifadə edildiyi haqqında.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-12">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
                  {section.title}
                </h2>
                <div className="text-muted-foreground whitespace-pre-line leading-relaxed">
                  {section.content}
                </div>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div className="max-w-3xl mx-auto mt-16 text-center bg-muted/30 rounded-2xl p-8">
            <h3 className="font-heading text-xl font-semibold text-foreground mb-3">
              Suallarınız var?
            </h3>
            <p className="text-muted-foreground mb-6">
              Gizlilik siyasəti ilə bağlı suallarınız üçün bizimlə əlaqə saxlayın.
            </p>
            <Link 
              to="/contact" 
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Bizimlə Əlaqə
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Privacy;
