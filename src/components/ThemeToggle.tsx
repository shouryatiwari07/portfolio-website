"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { isMobile } from "react-device-detect";
import { usePortalStore, useThemeStore } from "@/store/portfolioStore";

export function ThemeToggle() {
  const ref = useRef<HTMLDivElement>(null);
  const { nextTheme, theme } = useThemeStore();
  const activePortalId = usePortalStore((s) => s.activePortalId);
  const [posClass, setPosClass] = useState("top-6 right-6");

  useEffect(() => {
    if (ref.current) {
      gsap.to(ref.current, {
        opacity: activePortalId ? 0 : 1,
        duration: 1,
        delay: activePortalId ? 0 : 1,
      });
    }
  }, [activePortalId]);

  useEffect(() => {
    setPosClass(isMobile ? "top-2 right-2" : "top-6 right-6");
  }, []);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme.color);
    }
  }, [theme.color]);

  return (
    <div
      className={`fixed ${posClass}`}
      ref={ref}
      style={{ opacity: 0, zIndex: 2 }}
    >
      <div className="flex items-center justify-center gap-2">
        <a
          className="hover:cursor-pointer"
          onClick={() => nextTheme()}
          aria-label="Toggle day or night theme"
        >
          <Image
            src="/icons/night-mode.svg"
            width={24}
            height={24}
            alt="Toggle theme"
            loading="lazy"
          />
        </a>
      </div>
    </div>
  );
}
