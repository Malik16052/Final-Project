import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/home/HeroSection";
import { NewsSection } from "@/components/home/NewsSection";
import { ArticlesSection } from "@/components/home/ArticlesSection";
import { PopularSection } from "@/components/home/PopularSection";
import { CoursesSection } from "@/components/home/CoursesSection";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { CTASection } from "@/components/home/CTASection";

const Index = () => {
  return (
    <Layout>
      <HeroSection />
      <PopularSection />
      <NewsSection />
      <ArticlesSection />
      <CoursesSection />
      <CategoriesSection />
      <CTASection />
    </Layout>
  );
};

export default Index;
