"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { NAV_SECTIONS } from "../data/landing.data";

const STICKY_NAV_THRESHOLD = 460;
const BOTTOM_OFFSET_THRESHOLD = 24;
const SECTION_ACTIVE_TOP_OFFSET = 240;
const STICKY_HEADER_HEIGHT = 68;

export function useLandingScrollSpy() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("program");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > STICKY_NAV_THRESHOLD);

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - BOTTOM_OFFSET_THRESHOLD
      ) {
        setActiveSection("tentang");
        return;
      }

      for (const sec of [...NAV_SECTIONS].reverse()) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top <= SECTION_ACTIVE_TOP_OFFSET) {
          setActiveSection(sec.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleNavClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
      e.preventDefault();
      const target = document.getElementById(sectionId);
      if (target) {
        const y =
          target.getBoundingClientRect().top +
          window.scrollY -
          STICKY_HEADER_HEIGHT;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    },
    []
  );

  return {
    scrolled,
    activeSection,
    scrollToTop,
    handleNavClick,
  };
}
