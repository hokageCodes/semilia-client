import HeroSection from "../../components/store/sections/HeroSection";
import ShopByCategoriesSection from "../../components/store/sections/ShopByCategoriesSection";
import FeaturedCollectionsSection from "../../components/store/sections/FeaturedCollectionsSection";
import FeaturedProductsSection from "../../components/store/sections/FeaturedProductsSection";
import StorySection from "../../components/store/sections/StorySection";
import TestimonialsSection from "../../components/store/sections/TestimonialsSection";
import ClientCamSection from "../../components/store/sections/ClientCamSection";
import FAQSection from "../../components/store/sections/FAQSection";
import CTASection from "../../components/store/sections/CTASection";
import NewsletterPopup from "../../components/store/NewsletterPopup";

export const metadata = {
  title: "Semilia — Contemporary African Fashion",
  description:
    "Semilia by Tailorgirl Fashion. Shop contemporary African womenswear and menswear — Adire dresses, co-ords, tops and more.",
  openGraph: {
    title: "Semilia — Contemporary African Fashion",
    description: "Shop contemporary African womenswear and menswear by Tailorgirl Fashion.",
    url: "/",
    type: "website",
  },
};

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedCollectionsSection />
      <ShopByCategoriesSection />
      <FeaturedProductsSection />
      <StorySection />
      <TestimonialsSection />
      <ClientCamSection />
      <FAQSection />
      <CTASection />
      <NewsletterPopup />
    </>
  );
}
