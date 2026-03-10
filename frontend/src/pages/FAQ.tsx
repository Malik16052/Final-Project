import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ = () => {
  const faqCategories = [
    {
      title: "Ümumi Suallar",
      items: [
        {
          question: "RTXP nədir?",
          answer: "RTXP (Rəqəmsal Tədris və Xəbər Platforması) xəbərlər, elmi məqalələr və dərs materiallarının yerləşdirilməsi, axtarılması və oxunması üçün müasir bir platformadır.",
        },
        {
          question: "Platformadan istifadə pulsuzdur?",
          answer: "Bəli, platformadakı bütün məzmunları pulsuz oxuya və yükləyə bilərsiniz. Bəzi premium xüsusiyyətlər üçün abunəlik tələb oluna bilər.",
        },
        {
          question: "Necə qeydiyyatdan keçə bilərəm?",
          answer: "Səhifənin yuxarı hissəsindəki 'Daxil ol' düyməsinə klikləyərək qeydiyyat formasını doldura bilərsiniz. E-poçt ünvanınız və şifrənizlə hesab yarada bilərsiniz.",
        },
      ],
    },
    {
      title: "Məzmun və Materiallar",
      items: [
        {
          question: "Məqalələri necə yükləyə bilərəm?",
          answer: "Hər məqalənin səhifəsində 'Yüklə' düyməsi var. Bu düyməyə klikləyərək məqaləni PDF formatında yükləyə bilərsiniz.",
        },
        {
          question: "Dərs materialları hansı formatlarda mövcuddur?",
          answer: "Dərs materialları video, PDF, prezentasiya və interaktiv formatlarda mövcuddur. Hər materialın yanında format göstərilir.",
        },
        {
          question: "Məzmunları offline olaraq görə bilərəmmi?",
          answer: "Bəli, yüklədiyiniz materialları offline olaraq görə bilərsiniz. Bunun üçün materialı əvvəlcədən yükləməlisiniz.",
        },
      ],
    },
    {
      title: "Müəllif olmaq",
      items: [
        {
          question: "Platformada məzmun paylaşa bilərəmmi?",
          answer: "Bəli, müəllif olaraq qeydiyyatdan keçərək öz məqalələrinizi, xəbərlərinizi və dərs materiallarınızı paylaşa bilərsiniz.",
        },
        {
          question: "Müəllif olmaq üçün nə etməliyəm?",
          answer: "Müəllif olmaq üçün qeydiyyatdan keçin və 'Müəllif ol' bölməsindən müraciət edin. Komandamız müraciətinizi yoxlayacaq.",
        },
        {
          question: "Məzmun dərc etmək üçün qaydalar varmı?",
          answer: "Bəli, bütün məzmunlar redaksiya komandamız tərəfindən yoxlanılır. Məzmun orijinal olmalı və platforma qaydalarına uyğun olmalıdır.",
        },
      ],
    },
    {
      title: "Texniki Dəstək",
      items: [
        {
          question: "Hesabıma daxil ola bilmirəm, nə edə bilərəm?",
          answer: "Şifrənizi unutmusunuzsa, 'Şifrəni unutdum' linkindən istifadə edərək yeni şifrə ala bilərsiniz. Problem davam edərsə, dəstək komandamızla əlaqə saxlayın.",
        },
        {
          question: "Texniki problemlər üçün kimə müraciət edə bilərəm?",
          answer: "Texniki problemlər üçün info@rtxp.az ünvanına e-poçt göndərə və ya Əlaqə səhifəsindəki formu doldura bilərsiniz.",
        },
        {
          question: "Mobil tətbiq varmı?",
          answer: "Hazırda mobil tətbiq üzərində işləyirik. Platformamız mobil cihazlarda da rahat istifadə oluna bilən responsive dizayna malikdir.",
        },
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
            <span className="text-primary-foreground">FAQ</span>
          </nav>
          <div className="max-w-3xl">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Tez-tez Verilən Suallar
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Platformamız haqqında ən çox verilən suallara cavablar.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-12">
            {faqCategories.map((category) => (
              <div key={category.title}>
                <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
                  {category.title}
                </h2>
                <Accordion type="single" collapsible className="space-y-4">
                  {category.items.map((item, index) => (
                    <AccordionItem 
                      key={index} 
                      value={`${category.title}-${index}`}
                      className="bg-muted/30 rounded-xl px-6 border-none"
                    >
                      <AccordionTrigger className="text-left font-medium hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>

          {/* Still have questions */}
          <div className="max-w-3xl mx-auto mt-16 text-center bg-muted/30 rounded-2xl p-8">
            <h3 className="font-heading text-xl font-semibold text-foreground mb-3">
              Hələ də sualınız var?
            </h3>
            <p className="text-muted-foreground mb-6">
              Axtardığınız cavabı tapa bilmədinizsə, bizimlə əlaqə saxlayın.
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

export default FAQ;
