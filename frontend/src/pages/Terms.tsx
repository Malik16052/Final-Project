import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";

const Terms = () => {
  const sections = [
    {
      title: "1. Ümumi Müddəalar",
      content: `Bu Qaydalar RTXP (Rəqəmsal Tədris və Xəbər Platforması) platformasından istifadə şərtlərini müəyyən edir. Platformadan istifadə etməklə siz bu qaydaları qəbul etmiş olursunuz.

Platforma Azərbaycan Respublikasının qanunvericiliyinə uyğun fəaliyyət göstərir. İstifadəçilər platformadan qanuni məqsədlər üçün istifadə etməyi öhdələrinə götürürlər.`,
    },
    {
      title: "2. Qeydiyyat və Hesab",
      content: `Platformadan tam istifadə etmək üçün qeydiyyatdan keçmək tələb olunur. Qeydiyyat zamanı doğru və aktual məlumatlar təqdim etməlisiniz.

Hesabınızın təhlükəsizliyindən siz məsuliyyət daşıyırsınız. Şifrənizi üçüncü şəxslərlə paylaşmayın. Hesabınızda şübhəli fəaliyyət aşkar etsəniz, dərhal bizimlə əlaqə saxlayın.`,
    },
    {
      title: "3. Məzmun Qaydaları",
      content: `Platformada paylaşılan bütün məzmunlar aşağıdakı tələblərə cavab verməlidir:

• Orijinal olmalı və ya müvafiq icazələr alınmalıdır
• Qanunsuz, zərərli və ya aldadıcı məzmun olmamalıdır
• Başqalarının hüquqlarını pozmamalıdır
• Spam və ya reklam xarakterli olmamalıdır
• Açıq-aşkar yalan məlumat olmamalıdır

Administrasiya qaydaları pozan məzmunu silmək və ya dəyişdirmək hüququna malikdir.`,
    },
    {
      title: "4. Müəlliflik Hüquqları",
      content: `Platformada paylaşılan məzmunların müəlliflik hüquqları müvafiq müəlliflərə məxsusdur. Məzmunların icazəsiz kopyalanması, paylaşılması və ya kommersiya məqsədilə istifadəsi qadağandır.

Müəlliflər öz məzmunlarını platformada paylaşmaqla, platformaya məzmunu göstərmək və yaymaq üçün lisenziya verirlər. Bu lisenziya qeyri-eksklüziv və ödənişsizdir.`,
    },
    {
      title: "5. Məsuliyyətin Məhdudlaşdırılması",
      content: `Platforma "olduğu kimi" təqdim edilir. Biz platformanın fasiləsiz və ya səhvsiz işləyəcəyinə zəmanət vermirik.

İstifadəçilərin platformadan istifadəsi nəticəsində yarana biləcək birbaşa və ya dolayı zərərlərə görə məsuliyyət daşımırıq. Platformadakı məzmunların düzgünlüyünə zəmanət verilmir.`,
    },
    {
      title: "6. Hesabın Dayandırılması",
      content: `Aşağıdakı hallarda hesabınız xəbərdarlıq edilmədən dayandırıla bilər:

• Qaydaların pozulması
• Qeyri-qanuni fəaliyyət
• Digər istifadəçilərə mane olmaq
• Saxtakarlıq və ya aldatma
• Sistemin təhlükəsizliyini pozmağa cəhd

Hesab dayandırıldıqda, hesaba bağlı bütün məlumatlar silinə bilər.`,
    },
    {
      title: "7. Gizlilik",
      content: `Şəxsi məlumatlarınızın qorunması bizim üçün önəmlidir. Məlumatlarınızın necə toplandığı və istifadə edildiyi haqqında ətraflı məlumat üçün Gizlilik Siyasətimizə baxın.

Biz şəxsi məlumatlarınızı üçüncü tərəflərə satmırıq. Məlumatlar yalnız xidmətlərimizi təkmilləşdirmək üçün istifadə olunur.`,
    },
    {
      title: "8. Dəyişikliklər",
      content: `Bu qaydalar vaxtaşırı yenilənə bilər. Əhəmiyyətli dəyişikliklər haqqında istifadəçilər məlumatlandırılacaq. Dəyişikliklərdən sonra platformadan istifadəyə davam etmək yeni qaydaların qəbul edilməsi deməkdir.

Son yenilənmə tarixi: 1 Yanvar 2024`,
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
            <span className="text-primary-foreground">Qaydalar</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              İstifadə Qaydaları
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Platformamızdan istifadə şərtləri və qaydaları.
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
              Qaydalarla bağlı suallarınız üçün bizimlə əlaqə saxlayın.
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

export default Terms;
