
import HeroSection from "@/components/home/HeroSection";
import CategorySection from "@/components/home/CategorySection";
import CanteenSection from "@/components/home/CanteenSection";
import PopularMealsSection from "@/components/home/PopularMealsSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import CallToActionSection from "@/components/home/CallToActionSection";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F7F0] text-[#303522]">
      <HeroSection />
      <CategorySection />
      <CanteenSection />
      <PopularMealsSection />
      <HowItWorksSection />
      <CallToActionSection />
      <Footer />
    </main>
  );
}
