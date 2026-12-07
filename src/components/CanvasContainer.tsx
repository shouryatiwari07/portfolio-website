"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Preload, ScrollControls, useProgress } from "@react-three/drei";
import gsap from "gsap";
import { isMobile } from "react-device-detect";
import { useThemeStore } from "@/store/portfolioStore";
import { CanvasLoader } from "./CanvasLoader";
import { ThemeToggle } from "./ThemeToggle";
import { ScrollHint } from "./ScrollHint";
import { PrewarmModels } from "./Models";

/** Fired once the canvas has finished its load-time stall and starts fading in. */
export const SCENE_READY_EVENT = "portfolio:scene-ready";

const GRAIN_BACKGROUND = {
  backgroundBlendMode: "soft-light",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E\")",
  backgroundRepeat: "repeat",
  backgroundSize: "100px",
};

export function CanvasContainer({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const themeColor = useThemeStore((s) => s.theme.color);
  const { progress, active, loaded } = useProgress();
  const revealedRef = useRef(false);
  const effectiveProgress = !active && loaded > 0 ? 100 : progress;
  const [canvasStyle, setCanvasStyle] = useState<React.CSSProperties>({
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0,
    overflow: "hidden",
    backgroundColor: "var(--theme-bg, #0690d4)",
    ...GRAIN_BACKGROUND,
  });
  const themeAppliedRef = useRef(false);

  useEffect(() => {
    if (!isMobile) {
      setCanvasStyle((prev) => ({
        ...prev,
        inset: "1rem",
        width: "calc(100% - 2rem)",
        height: "calc(100% - 2rem)",
      }));
    }
  }, []);

  useEffect(() => {
    const revealCanvas = () => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      // Right after loading, the GPU compiles every shader and uploads the
      // textures, which freezes the page for a second or two. A fade started
      // then skips straight to visible (the "flash"), so wait for steady frames.
      let last = performance.now();
      const start = last;
      let smooth = 0;
      const tick = (now: number) => {
        smooth = now - last < 40 ? smooth + 1 : 0;
        last = now;
        if (smooth >= 15 || now - start > 8000) {
          gsap.to(".base-canvas", { opacity: 1, duration: 0.9 });
          window.dispatchEvent(new Event(SCENE_READY_EVENT));
          (window as unknown as Record<string, boolean>)[SCENE_READY_EVENT] = true;
        } else {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    };

    if (effectiveProgress >= 100) {
      revealCanvas();
      return;
    }

    const fallbackTimer = setTimeout(revealCanvas, 2800);
    return () => clearTimeout(fallbackTimer);
  }, [effectiveProgress]);

  useEffect(() => {
    document.documentElement.style.setProperty("--theme-bg", themeColor);
    // First run: the colour is already painted, so set it without a fade.
    const duration = themeAppliedRef.current ? 1 : 0;
    themeAppliedRef.current = true;
    // Both wrappers paint var(--theme-bg); CSS transitions the change.
    for (const el of [wrapperRef.current, canvasWrapRef.current]) {
      if (el) el.style.transition = `background-color ${duration}s ease`;
    }
  }, [themeColor]);

  return (
    <div className="h-[100dvh] wrapper relative">
      <div
        className="h-[100dvh] relative"
        ref={wrapperRef}
        style={{ backgroundColor: "var(--theme-bg, #0690d4)" }}
      >
        <div
          ref={canvasWrapRef}
          className="base-canvas"
          style={canvasStyle}
        >
          <Canvas shadows dpr={[1, 2]}>
            <Suspense fallback={null}>
              <ambientLight intensity={0.5} />
              <ScrollControls
                pages={4}
                damping={0.4}
                maxSpeed={1}
                distance={1}
                style={{ zIndex: 1 }}
              >
                {children}
                <PrewarmModels />
              </ScrollControls>
              <Preload all />
            </Suspense>
            <AdaptiveDpr pixelated />
          </Canvas>
        </div>
        <CanvasLoader progress={effectiveProgress} />
      </div>
      <ThemeToggle />
      <ScrollHint />
    </div>
  );
}
