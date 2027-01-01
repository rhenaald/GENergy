"use client";

import { useGenbi } from "@/context/GenbiContext";
import { DivisionsAccordion } from "../components/DivisionsAccordion";
import { EcosystemSection } from "../components/EcosystemSection";
import { HeroSection } from "../components/HeroSection";
import { LandingFooter } from "../components/LandingFooter";
import { MobileStickyNav } from "../components/MobileStickyNav";
import { ProgramShowcase } from "../components/ProgramShowcase";
import { StickyTopNav } from "../components/StickyTopNav";
import { useLandingScrollSpy } from "../hooks/use-landing-scroll-spy";

export function LandingView() {
  const { isAuthenticated, state } = useGenbi();
  const { scrolled, activeSection, scrollToTop, handleNavClick } =
    useLandingScrollSpy();

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F172A]">
      <MobileStickyNav
        activeSection={activeSection}
        isAuthenticated={isAuthenticated}
        onScrollToTop={scrollToTop}
        onNavClick={handleNavClick}
      />

      <StickyTopNav
        visible={scrolled}
        activeSection={activeSection}
        isAuthenticated={isAuthenticated}
        onScrollToTop={scrollToTop}
        onNavClick={handleNavClick}
      />

      <HeroSection
        isAuthenticated={isAuthenticated}
        memberCount={state.users.length}
        onNavClick={handleNavClick}
      />

      <ProgramShowcase onNavClick={handleNavClick} />

      <DivisionsAccordion />

      <EcosystemSection />

      <LandingFooter
        isAuthenticated={isAuthenticated}
        onScrollToTop={scrollToTop}
      />
    </div>
  );
}
