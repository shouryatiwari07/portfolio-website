"use client";

import React, { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Svg, Text, useCursor, useScroll } from "@react-three/drei";
import type * as THREE from "three";
import gsap from "gsap";
import { isMobile } from "react-device-detect";
import { SOCIAL_LINKS, type SocialLinkItem } from "@/data/portfolioData";

function FooterLinkItem({ link }: { link: SocialLinkItem }) {
  const textRef = useRef<{ letterSpacing?: number }>(null);
  const [hovered, setHovered] = useState(false);

  const openUrl = () => {
    window.open(link.url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    if (isMobile || !textRef.current) return;
    const target = textRef.current;
    gsap.to(target, { letterSpacing: hovered ? 0.3 : 0, duration: 0.3 });
    return () => {
      gsap.killTweensOf(target);
    };
  }, [hovered]);

  useCursor(hovered);

  if (isMobile) {
    return (
      <Svg
        onClick={openUrl}
        scale={0.015}
        position={[0.1, 0.25, 0]}
        src={`/${link.icon}`}
      />
    );
  }

  return (
    <Text
      ref={textRef}
      font="/Vercetti-Regular.woff"
      fontSize={0.2}
      color="white"
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={openUrl}
    >
      {link.name.toUpperCase()}
    </Text>
  );
}

export function FooterLinks() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();

  useFrame(() => {
    const visibleRange = scroll.range(0.8, 0.2);
    if (groupRef.current) {
      groupRef.current.visible = visibleRange > 0;
    }
  });

  const spacing = isMobile ? 1.15 : 2.7;
  const startOffset = -((SOCIAL_LINKS.length - 1) * spacing) / 2;

  return (
    <group
      position={[0, -44, 18]}
      rotation={[-Math.PI / 2, 0, 0]}
      ref={groupRef}
    >
      <group position={[startOffset, 0, 0]}>
        {SOCIAL_LINKS.map((link, idx) => (
          <group key={link.name} position={[idx * spacing, 0, 0]}>
            <FooterLinkItem link={link} />
          </group>
        ))}
      </group>
    </group>
  );
}
