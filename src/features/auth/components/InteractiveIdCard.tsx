"use client";

import { motion } from "framer-motion";
import { useIdCardPhysics } from "../hooks/use-id-card-physics";
import type { InteractiveIdCardProps } from "../types/auth.types";
import { IdCardBackFace } from "./IdCardBackFace";
import { IdCardFrontFace } from "./IdCardFrontFace";

export function InteractiveIdCard({
  fullName,
  nim,
  divisionName,
  roleLabel,
  prodi,
}: InteractiveIdCardProps) {
  const {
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
  } = useIdCardPhysics();

  return (
    <div className="relative flex flex-col items-center pt-16 select-none">
      {/* Dynamic SVG Lanyard Strap */}
      <svg
        width="320"
        height="240"
        viewBox="0 0 320 240"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-10 overflow-visible"
      >
        <defs>
          <linearGradient
            id="lanyard-grad"
            x1="160"
            y1="0"
            x2="160"
            y2="140"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#001F5C" />
            <stop offset="100%" stopColor="#00338D" />
          </linearGradient>
        </defs>
        <motion.line
          x1={160}
          y1={0}
          x2={strapEndX}
          y2={strapEndY}
          stroke="url(#lanyard-grad)"
          strokeWidth={26}
          strokeLinecap="butt"
        />
      </svg>

      {/* Pullable & 3D Spinnable Card */}
      <motion.div
        drag
        dragConstraints={{ top: -12, bottom: 75, left: -55, right: 55 }}
        dragElastic={0.35}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 260, bounceDamping: 18 }}
        style={{
          x: dragX,
          y: dragY,
          perspective: 1100,
          transformOrigin: "top center",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrLeave}
        onPointerLeave={handlePointerUpOrLeave}
        whileDrag={{ cursor: "grabbing" }}
        className="relative z-20 w-[252px] cursor-grab sm:w-[270px]"
      >
        {/* Metal Grommet Clip */}
        <div className="pointer-events-none absolute -top-3 left-1/2 z-30 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-slate-300 bg-slate-100 shadow-xs">
          <div className="h-2 w-2 rounded-full bg-slate-700" />
        </div>

        <motion.div
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
          className="relative h-[395px] w-full sm:h-[415px]"
        >
          <IdCardFrontFace
            fullName={fullName}
            nim={nim}
            divisionName={divisionName}
            roleLabel={roleLabel}
            prodi={prodi}
            glareBg={glareBg}
          />
          <IdCardBackFace
            fullName={fullName}
            divisionName={divisionName}
            glareBg={glareBg}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
