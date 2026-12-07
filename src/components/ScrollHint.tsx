"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { usePortalStore, useScrollStore } from "@/store/portfolioStore";

export function ScrollHint() {
  const [label, setLabel] = useState<"SCROLL" | "PAN" | "">("");
  const [visible, setVisible] = useState(false);
  const activePortalId = usePortalStore((s) => s.activePortalId);
  const scrollProgress = useScrollStore((s) => s.scrollProgress);

  useEffect(() => {
    if (activePortalId) {
      if (activePortalId === "work") {
        setLabel("SCROLL");
        setVisible(scrollProgress === 0);
      } else {
        setLabel("PAN");
        setVisible(true);
      }
    } else if (scrollProgress === 0) {
      setLabel("SCROLL");
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [activePortalId, scrollProgress]);

  useEffect(() => {
    if (visible) {
      gsap.to(".scroll-hint", { opacity: 1, duration: 1.5, delay: 1.5 });
    } else {
      gsap.killTweensOf(".scroll-hint");
      gsap.to(".scroll-hint", { opacity: 0, duration: 0.5 });
    }
  }, [visible]);

  return (
    <div
      className="fixed w-full bottom-5 scroll-hint pointer-events-none"
      style={{ opacity: 0 }}
    >
      <div className="flex items-center justify-center gap-1.5 animate-pulse">
        <Image
          src={
            label === "PAN"
              ? "/icons/chevrons-left-right.svg"
              : "/icons/chevrons-up-down.svg"
          }
          width={18}
          height={18}
          alt={label || "scroll"}
          loading="lazy"
        />
        <span className="text-white text-xs tracking-widest font-sans">
          {label}
        </span>
      </div>
    </div>
  );
}
