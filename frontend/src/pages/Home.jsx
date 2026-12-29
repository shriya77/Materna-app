import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "@/firebase";
import { Navbar } from "../components/Navbar";
import { StarStill } from "@/components/StarStill";
import { HeroSection } from "../components/HeroSection";
import { AboutSection } from "../components/AboutSection";
import { SkillsSection } from "../components/Mission";
import { ContactSection } from "../components/ContactSection";
import { Footer } from "../components/Footer";
import bgVideo from "@/assets/sky1.mp4";

export const Home = () => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        navigate("/community");
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  if (loading) return null;

  return (
    <div className="relative min-h-screen text-foreground overflow-x-hidden">
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="fixed top-0 left-0 w-full h-screen object-cover -z-20"
      >
        <source src={bgVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div className="fixed top-0 left-0 w-full h-screen bg-white/50 backdrop-blur-sm -z-10"></div>

      {/* Navbar */}
      <Navbar />

      {/* Background Effects + Main Content */}
      <div className="relative z-0">
        <StarStill />
        <main>
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ContactSection />
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};
