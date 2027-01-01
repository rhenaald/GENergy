"use client";

import { useRef, type PointerEvent } from "react";
import {
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export function useIdCardPhysics() {
  // Elastic drag x/y for pulling the lanyard
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // SVG lanyard endpoints locked directly to the card's top clip
  const strapEndX = useTransform(dragX, (x) => 160 + x);
  const strapEndY = useTransform(dragY, (y) => 64 + y);

  // Continuous 3D spin (rotateY) + subtle tilt (rotateX)
  const spinTarget = useRef(0);
  const rawSpinY = useMotionValue(0);
  const rawTiltX = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const rotateY = useSpring(rawSpinY, { stiffness: 150, damping: 20 });
  const rotateX = useSpring(rawTiltX, { stiffness: 220, damping: 22 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 62%)`;

  const lastPointerX = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawTiltX.set((0.5 - py) * 18);
    glareX.set(px * 100);
    glareY.set(py * 100);

    if (isDraggingRef.current && lastPointerX.current !== null) {
      const dx = e.clientX - lastPointerX.current;
      spinTarget.current += dx * 1.15;
      rawSpinY.set(spinTarget.current);
      lastPointerX.current = e.clientX;
    } else if (!isDraggingRef.current) {
      const baseAngle = Math.round(spinTarget.current / 180) * 180;
      spinTarget.current = baseAngle;
      rawSpinY.set(baseAngle + (px - 0.5) * 26);
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    lastPointerX.current = e.clientX;
  };

  const handlePointerUpOrLeave = () => {
    if (isDraggingRef.current) {
      const snapped = Math.round(spinTarget.current / 180) * 180;
      spinTarget.current = snapped;
      rawSpinY.set(snapped);
    }
    isDraggingRef.current = false;
    lastPointerX.current = null;
    rawTiltX.set(0);
    glareX.set(50);
    glareY.set(30);
  };

  return {
    dragX,
    dragY,
    strapEndX,
    strapEndY,
    rotateX,
    rotateY,
    glareBg,
    handlePointerDown,
    handlePointerMove,
    handlePointerUpOrLeave,
  };
}
