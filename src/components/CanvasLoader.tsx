"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { isMobile } from "react-device-detect";

function CanvasLoaderInner({ progress }: { progress: number }) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", updateSize);
    updateSize();
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const clamped = Math.max(0, Math.min(100, progress));
  const outerW = Math.max(0, size.width - 16);
  const outerH = Math.max(0, size.height - 16);
  const rectW = Math.max(0, outerW - 3);
  const rectH = Math.max(0, outerH - 3);
  const perimeter = rectW > 0 && rectH > 0 ? 2 * rectW + 2 * rectH : 0;

  if (outerW <= 3 || outerH <= 3) return null;

  if (isMobile) {
    return (
      <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none">
        <div
          className="relative w-[100px] transition-all duration-500 font-sans font-bold"
          style={{
            opacity: 0.7 * (progress !== 100 ? 1 : 0),
            fontSize: "0.6rem",
          }}
        >
          <div className="absolute w-[100px] bg-black opacity-30 h-[2px]" />
          <div
            className="absolute transition-all duration-500 ease-in-out"
            style={{
              height: "2px",
              width: `${progress}%`,
              backgroundColor: "white",
            }}
          />
          <div className="mt-2 text-white">{progress.toFixed(2)}%</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed top-0 left-0 w-full h-full flex items-center justify-center pointer-events-none"
      style={{ padding: "1rem" }}
    >
      <svg
        width={outerW}
        height={outerH}
        viewBox={`0 0 ${outerW} ${outerH}`}
        style={{ display: outerW > 0 && outerH > 0 ? "block" : "none" }}
      >
        <rect
          x={1}
          y={1}
          width={rectW}
          height={rectH}
          fill="none"
          strokeWidth={3}
          stroke="rgba(0, 0, 0, 0.2)"
        />
        <rect
          x={1}
          y={1}
          width={rectW}
          height={rectH}
          fill="none"
          strokeWidth={3}
          stroke="rgba(255, 255, 255, 0.7)"
          style={{
            strokeDasharray: perimeter,
            strokeDashoffset: perimeter - (perimeter * clamped) / 100,
            transition: "stroke-dashoffset 1s ease-in-out",
          }}
        />
      </svg>
    </div>
  );
}

export const CanvasLoader = dynamic(
  () => Promise.resolve(CanvasLoaderInner),
  { ssr: false }
);
