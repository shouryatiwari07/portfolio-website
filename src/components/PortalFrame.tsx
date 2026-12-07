"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Edges, MeshPortalMaterial, Text, useScroll } from "@react-three/drei";
import gsap from "gsap";
import { isMobile } from "react-device-detect";
import { type PortalId, usePortalStore } from "@/store/portfolioStore";

interface PortalFrameProps {
  id: PortalId;
  title: string;
  color: string;
  textAlign: "left" | "right" | "center";
  position: THREE.Vector3;
  children: React.ReactNode;
}

function createMobileTriangleGeometry(isWorkPortal: boolean) {
  const points = isWorkPortal
    ? [
        [-1, 2, 0],
        [-1, -2, 0],
        [3, -2, 0],
      ]
    : [
        [-3, 2, 0],
        [1, -2, 0],
        [1, 2, 0],
      ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(points.flat()), 3)
  );
  geometry.computeVertexNormals();
  geometry.setAttribute(
    "uv",
    new THREE.BufferAttribute(new Float32Array([0.5, 0, 0, 1, 1, 1]), 2)
  );
  return geometry;
}

export function PortalFrame({
  id,
  title,
  color,
  textAlign,
  position,
  children,
}: PortalFrameProps) {
  const titleRef = useRef<{ fillOpacity: number; position: THREE.Vector3 }>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const backingRef = useRef<THREE.Mesh>(null);
  const portalRef = useRef<React.ComponentRef<typeof MeshPortalMaterial>>(null);

  const { camera } = useThree();
  const setActivePortal = usePortalStore((s) => s.setActivePortal);
  const isCurrentActive = usePortalStore((s) => s.activePortalId === id);
  const activePortalId = usePortalStore((s) => s.activePortalId);
  const scroll = useScroll();

  const mobileGeo = useMemo(
    () => (isMobile ? createMobileTriangleGeometry(id === "work") : null),
    [id]
  );

  useEffect(() => {
    if (isMobile && titleRef.current) {
      const isWork = id === "work";
      gsap.to(titleRef.current, {
        fontSize: 0.13,
        maxWidth: 4,
        color: isWork ? "#FFF" : "#888",
        letterSpacing: 0.4,
      });
      gsap.to(titleRef.current.position, {
        x: isWork ? 1 : -1,
        y: isWork ? -1.7 : 1.5,
        duration: 0.5,
      });
    }
  }, [id]);

  useFrame(() => {
    const fadeRange = scroll.range(0.95, 0.05);
    if (isMobile && titleRef.current) {
      titleRef.current.fillOpacity = fadeRange;
    }
  });

  const handleClose = useCallback(
    (force = false) => {
      if (!force && !usePortalStore.getState().activePortalId) return;
      setActivePortal(null);
      gsap.to(camera.position, { x: 0, duration: 1 });
      gsap.to(camera.rotation, { x: -Math.PI / 2, y: 0, duration: 1 });
      if (portalRef.current) {
        gsap.to(portalRef.current, { blend: 0, duration: 1 });
      }
      const closeBtn = document.querySelector(".close");
      if (closeBtn) {
        gsap.to(closeBtn, {
          scale: 0,
          duration: 0.5,
          onComplete: () => {
            document.querySelectorAll(".close").forEach((el) => el.remove());
          },
        });
      }
    },
    [camera, setActivePortal]
  );

  useEffect(() => {
    if (!isCurrentActive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !usePortalStore.getState().activeShowcase) {
        handleClose(true);
      }
    };
    document.body.addEventListener("keydown", onKeyDown);
    return () => document.body.removeEventListener("keydown", onKeyDown);
  }, [isCurrentActive, handleClose]);

  const handleOpen = (event: { stopPropagation: () => void }) => {
    if (isCurrentActive || activePortalId) return;
    event.stopPropagation();
    setActivePortal(id);
    document.body.style.cursor = "auto";

    if (!document.querySelector(".close")) {
      const closeEl = document.createElement("div");
      closeEl.className = "fixed close";
      closeEl.style.transform = "rotateX(90deg)";
      closeEl.onclick = () => handleClose(true);
      document.body.appendChild(closeEl);
      gsap.fromTo(
        closeEl,
        { scale: 0, rotate: "-180deg" },
        {
          opacity: 1,
          zIndex: 10,
          transform: "rotateX(0deg)",
          scale: 1,
          duration: 1,
        }
      );
    }

    if (portalRef.current) {
      gsap.to(portalRef.current, { blend: 1, duration: 0.5 });
    }
  };

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={handleOpen}
      onPointerOver={() => {
        if (!isCurrentActive && !isMobile) {
          document.body.style.cursor = "pointer";
          if (titleRef.current) {
            gsap.to(titleRef.current, { fillOpacity: 1 });
          }
          if (meshRef.current && backingRef.current) {
            gsap.to(meshRef.current.position, { z: 0.5, duration: 0.4 });
            gsap.to(backingRef.current.scale, {
              x: 1,
              y: 1,
              z: 1,
              duration: 0.4,
            });
          }
        }
      }}
      onPointerOut={() => {
        if (!isMobile) {
          document.body.style.cursor = "auto";
          if (titleRef.current) {
            gsap.to(titleRef.current, { fillOpacity: 0 });
          }
          if (meshRef.current && backingRef.current) {
            gsap.to(meshRef.current.position, { z: 0, duration: 0.4 });
            gsap.to(backingRef.current.scale, {
              x: 0,
              y: 0,
              z: 0,
              duration: 0.4,
            });
          }
        }
      }}
    >
      {mobileGeo ? (
        <primitive object={mobileGeo} attach="geometry" />
      ) : (
        <planeGeometry args={[4, 4, 1]} />
      )}

      <group>
        <mesh position={[0, 0, -0.26]} ref={backingRef} scale={[0, 0, 0]}>
          <boxGeometry args={[4, 4, 0.5]} />
          <meshPhysicalMaterial color="#444" transparent opacity={0.3} />
          <Edges color="rgba(255, 255, 255, 0.05)" lineWidth={0.1} />
        </mesh>
        <Text
          position={[0, -1.8, 0.4]}
          font="/soria-font.ttf"
          maxWidth={2.4}
          anchorX="center"
          anchorY="bottom"
          fontSize={0.62}
          color="white"
          textAlign={textAlign}
          fillOpacity={0}
          ref={titleRef}
        >
          {title}
        </Text>
      </group>

      <MeshPortalMaterial ref={portalRef} blend={0} resolution={0} blur={0}>
        <color attach="background" args={[color]} />
        {children}
      </MeshPortalMaterial>
    </mesh>
  );
}
