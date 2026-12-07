"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  Cloud,
  Clouds,
  Stars,
  Text,
  useScroll,
} from "@react-three/drei";
import gsap from "gsap";
import { useThemeStore } from "@/store/portfolioStore";
import { DEVELOPER_PROFILE, TUNNEL_COPY } from "@/data/portfolioData";
import { WindowModel } from "./Models";
import { SCENE_READY_EVENT } from "./CanvasContainer";

export function Starfield() {
  const isDark = useThemeStore((s) => s.theme.type === "dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isDark) return null;

  return (
    <Stars
      radius={200}
      depth={100}
      count={5000}
      factor={10}
      saturation={10}
      fade
      speed={1}
    />
  );
}

function CloudLayer() {
  return (
    <Clouds
      material={THREE.MeshBasicMaterial}
      texture="/cloud.png"
      position={[0, -5, 0]}
      frustumCulled={false}
    >
      <Cloud
        seed={1}
        segments={1}
        concentrate="inside"
        bounds={[10, 10, 10]}
        growth={3}
        position={[-1, 0, 0]}
        smallestVolume={2}
        scale={1.9}
        volume={2}
        speed={0.2}
        fade={5}
      />
      <Cloud
        seed={3}
        segments={1}
        concentrate="outside"
        bounds={[10, 10, 10]}
        growth={2}
        position={[2, 0, 2]}
        smallestVolume={2}
        scale={1}
        volume={2}
        fade={3}
        speed={0.1}
      />
      <Cloud
        seed={4}
        segments={1}
        concentrate="outside"
        bounds={[10, 20, 15]}
        growth={4}
        position={[-10, -10, 4]}
        smallestVolume={2}
        scale={2}
        speed={0.2}
        volume={3}
      />
      <Cloud
        seed={5}
        segments={1}
        concentrate="outside"
        bounds={[5, 5, 5]}
        growth={2}
        position={[6, -3, 8]}
        smallestVolume={2}
        scale={2}
        volume={2}
        fade={0.1}
        speed={0.1}
      />
      <Cloud
        seed={6}
        segments={1}
        concentrate="outside"
        bounds={[5, 5, 5]}
        growth={2}
        position={[0, -20, 20]}
        smallestVolume={2}
        scale={4}
        volume={3}
        fade={0.1}
        speed={0.1}
      />
      <Cloud
        seed={7}
        segments={1}
        concentrate="outside"
        bounds={[5, 5, 5]}
        growth={2}
        position={[10, -15, -5]}
        smallestVolume={2}
        scale={3}
        volume={3}
        fade={0.1}
        speed={0.1}
      />
    </Clouds>
  );
}

function TypographyTunnel() {
  const scroll = useScroll();
  const tunnelRef = useRef<THREE.Group>(null);
  const soria = { font: "/soria-font.ttf" };

  useFrame(() => {
    const rotRange = scroll.range(0.65, 0.15);
    if (tunnelRef.current) {
      tunnelRef.current.setRotationFromAxisAngle(
        new THREE.Vector3(0, -1, 0),
        0.5 * Math.PI * rotRange
      );
      tunnelRef.current.position.x = -0.6 * rotRange;
      tunnelRef.current.position.z = -0.6 * rotRange;
    }
  });

  return (
    <group position={[0, -0.3, 0]} ref={tunnelRef}>
      <Text
        color="white"
        anchorX="left"
        anchorY="middle"
        fontSize={1.3}
        position={[0.12, 0, 0]}
        {...soria}
        scale={[1, -1, 1]}
        rotation={[0, 0, -Math.PI / 2]}
      >
        {TUNNEL_COPY.frontWallPrimary}
      </Text>
      <Text
        color="white"
        anchorX="right"
        anchorY="middle"
        {...soria}
        scale={[-1, -1, 1]}
        fontSize={1.3}
        position={[0.12, 0, -1.4]}
        rotation={[0, 0, -Math.PI / 2]}
      >
        {TUNNEL_COPY.frontWallSecondary}
      </Text>
      <group position={[-0.45, 0, -0.3]}>
        <Text
          color="white"
          anchorX="left"
          anchorY="middle"
          {...soria}
          scale={[1, -1, 1]}
          fontSize={0.8}
          rotation={[0, -Math.PI / 2, -Math.PI / 2]}
        >
          {TUNNEL_COPY.leftWallTop}
        </Text>
        <Text
          color="white"
          anchorX="left"
          anchorY="middle"
          {...soria}
          scale={[1, -1, 1]}
          fontSize={0.8}
          position={[0, 0, -0.6]}
          rotation={[0, -Math.PI / 2, -Math.PI / 2]}
        >
          {TUNNEL_COPY.leftWallBottom}
        </Text>
      </group>
      <group position={[0.45, 0, -0.3]}>
        <Text
          color="white"
          anchorX="right"
          anchorY="middle"
          {...soria}
          scale={[-1, -1, 1]}
          fontSize={0.8}
          rotation={[0, -Math.PI / 2, -Math.PI / 2]}
        >
          {TUNNEL_COPY.rightWallTop}
        </Text>
        <Text
          color="white"
          anchorX="right"
          anchorY="middle"
          {...soria}
          scale={[-1, -1, 1]}
          fontSize={0.8}
          position={[0, 0, -0.6]}
          rotation={[0, -Math.PI / 2, -Math.PI / 2]}
        >
          {TUNNEL_COPY.rightWallBottom}
        </Text>
      </group>
    </group>
  );
}

export function HeroScene() {
  const titleGroupRef = useRef<THREE.Group>(null);
  useEffect(() => {
    const group = titleGroupRef.current;
    if (!group) return;
    // Keep the name below view until the canvas fades in, then rise once.
    group.position.y = -10;
    const rise = () => gsap.to(group.position, { y: 0, duration: 3 });
    if ((window as unknown as Record<string, boolean>)[SCENE_READY_EVENT]) {
      rise();
      return;
    }
    window.addEventListener(SCENE_READY_EVENT, rise, { once: true });
    return () => window.removeEventListener(SCENE_READY_EVENT, rise);
  }, []);

  return (
    <>
      <group ref={titleGroupRef}>
        <Text
          position={[0, 2, -10]}
          font="/soria-font.ttf"
          fontSize={1.3}
          color="white"
        >
          {DEVELOPER_PROFILE.name}
        </Text>
      </group>
      <Starfield />
      <CloudLayer />
      <group position={[0, -25, 5.69]}>
        <pointLight
          castShadow
          position={[1, 1, -2.5]}
          intensity={60}
          distance={10}
        />
        <WindowModel />
        <TypographyTunnel />
      </group>
    </>
  );
}
