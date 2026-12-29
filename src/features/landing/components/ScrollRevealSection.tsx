"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScrollRevealSectionProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Continuous scroll-driven reveal & exit:
 * Smoothly fades/slides in when scrolling down into view,
 * and smoothly fades/slides out when scrolling back up out of view.
 */
export function ScrollRevealSection({
  id,
  className,
  children,
}: ScrollRevealSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 94%", "end 8%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.4,
  });

  const opacity = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [0, 1, 1, 0]);
  const y = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [36, 0, 0, -28]);
  const scale = useTransform(
    smoothProgress,
    [0, 0.16, 0.84, 1],
    [0.97, 1, 1, 0.98]
  );

  return (
    <motion.section
      ref={ref}
      id={id}
      style={{ opacity, y, scale }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.section>
  );
}
