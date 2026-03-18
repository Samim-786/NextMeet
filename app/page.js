// app/page.jsx
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background */}
      <div className="bg-grid" style={{ position: "absolute", inset: 0 }} />
      <div className="orb orb-cyan" style={{ width: 600, height: 600, top: "-10%", left: "-5%" }} />
      <div className="orb orb-indigo" style={{ width: 500, height: 500, bottom: "0%", right: "-5%" }} />

      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Footer />
    </main>
  );
}