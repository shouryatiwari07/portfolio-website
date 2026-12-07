"use client";

import React from "react";
import { CanvasContainer } from "@/components/CanvasContainer";
import { CameraRig } from "@/components/CameraRig";
import { HeroScene } from "@/components/HeroScene";
import { ExperienceSection } from "@/components/ExperienceSection";
import { FooterLinks } from "@/components/FooterLinks";
import { ShowcaseOverlay } from "@/components/ShowcaseOverlay";

export default function HomePage() {
  return (
    <>
      <CanvasContainer>
        <CameraRig>
          <HeroScene />
          <ExperienceSection />
          <FooterLinks />
        </CameraRig>
      </CanvasContainer>
      <ShowcaseOverlay />
    </>
  );
}
