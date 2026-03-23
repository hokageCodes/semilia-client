import Navbar from "../components/store/Navbar";
import Footer from "../components/store/Footer";
import CartDrawer from "../components/store/CartDrawer";
import { CartProvider } from "../lib/CartContext";
import { StoreAuthProvider } from "../lib/StoreAuthContext";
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

import HeroSection from "../components/store/sections/HeroSection";
import FeaturedCollectionsSection from "../components/store/sections/FeaturedCollectionsSection";
import FeaturedProductsSection from "../components/store/sections/FeaturedProductsSection";
import StorySection from "../components/store/sections/StorySection";
import LogbookSection from "../components/store/sections/LogbookSection";
import TestimonialsSection from "../components/store/sections/TestimonialsSection";
import ClientCamSection from "../components/store/sections/ClientCamSection";
import FAQSection from "../components/store/sections/FAQSection";
import CTASection from "../components/store/sections/CTASection";

export default function Home() {
  return (
    <StoreAuthProvider>
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 pt-18 px-2 lg:px-0">
          <HeroSection />
          <FeaturedCollectionsSection />
          <FeaturedProductsSection />
          <StorySection />
          <LogbookSection />
          <TestimonialsSection />
          <ClientCamSection />
          <FAQSection />
          <CTASection />
        </main>
        <Footer />
      </div>
      <CartDrawer />
    </CartProvider>
    </StoreAuthProvider>
  );
}
