"use client";

import React, { useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import { isMobile } from "react-device-detect";
import { usePortalStore, useScrollStore } from "@/store/portfolioStore";

export function CameraRig({ children }: { children: React.ReactNode }) {
  const { camera } = useThree();
  const getState = useThree((s) => s.get);
  const scroll = useScroll();
  const isPortalOpen = usePortalStore((s) => Boolean(s.activePortalId));
  // The work portal has its own scroll layer on top; the projects portal needs
  // this layer to keep receiving pointer events for mouse panning and clicks.
  const isWorkOpen = usePortalStore((s) => s.activePortalId === "work");
  const setScrollProgress = useScrollStore((s) => s.setScrollProgress);

  useEffect(() => {
    if (!scroll?.el) return;
    scroll.el.style.overflowY = isPortalOpen ? "hidden" : "auto";
    scroll.el.style.pointerEvents = isWorkOpen ? "none" : "auto";
    scroll.el.style.zIndex = isWorkOpen ? "-1" : "1";
  }, [isPortalOpen, isWorkOpen, scroll]);

  useFrame((state, delta) => {
    // drei's ScrollControls only reads scroll from the element connected to the
    // canvas events. Re-renders (e.g. a theme switch) can leave a different
    // element connected, which freezes page scrolling. Reconnect the page one.
    if (!isPortalOpen && scroll?.el) {
      const { events } = getState();
      if (events.connected !== scroll.el) events.connect?.(scroll.el);
    }

    if (scroll) {
      const pitchRange = scroll.range(0, 0.3);
      const dropRange = scroll.range(0.3, 0.5);
      const pushRange = scroll.range(0.85, 0.18);

      if (!isPortalOpen) {
        camera.rotation.x = THREE.MathUtils.damp(
          camera.rotation.x,
          -0.5 * Math.PI * pitchRange,
          5,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          -37 * dropRange,
          7,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          5 + 10 * pushRange,
          7,
          delta
        );
        setScrollProgress(scroll.range(0, 1));
      }

      if (!isMobile && !isPortalOpen) {
        camera.rotation.y = THREE.MathUtils.lerp(
          camera.rotation.y,
          -(state.pointer.x * Math.PI) / 90,
          0.05
        );
      }
    }
  });

  const childArray = Array.isArray(children) ? children : [children];

  return (
    <>
      {childArray.map((child, idx) => (
        <group key={idx}>{child}</group>
      ))}
    </>
  );
}
