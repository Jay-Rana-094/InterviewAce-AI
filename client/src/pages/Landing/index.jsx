import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import Companies from "@/components/landing/Companies";
import Features from "@/components/landing/Features";

const Landing = () => {
  return (
    <>
      <Navbar />
      <HeroSection />
      <Companies />
      <Features />
    </>
  );
};

export default Landing;