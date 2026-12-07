"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Box,
  Edges,
  Line,
  ScrollControls,
  Text,
  useScroll,
} from "@react-three/drei";
import gsap from "gsap";
import { isMobile } from "react-device-detect";
import {
  EXPERIENCE_MILESTONES,
  type ExperienceMilestone,
  PROJECT_SLOTS,
  type ProjectItem,
} from "@/data/portfolioData";
import { usePortalStore, useRepoStore, useScrollStore } from "@/store/portfolioStore";
import { DaliModel, WandererModel } from "./Models";
import { PortalFrame } from "./PortalFrame";

const LEFT_OFFSET = new THREE.Vector3(-0.3, 0, -0.1);
const RIGHT_OFFSET = new THREE.Vector3(0.3, 0, -0.1);

function MilestoneNode({
  point,
  diff,
}: {
  point: ExperienceMilestone;
  diff: number;
}) {
  const labelOffset = useMemo(() => {
    if (point.position === "left") return LEFT_OFFSET;
    if (point.position === "right") return RIGHT_OFFSET;
    return new THREE.Vector3();
  }, [point.position]);

  const anchorX = point.position === "left" ? "right" : "left";

  const textProps = useMemo(
    () => ({
      font: "/Vercetti-Regular.woff",
      color: "white",
      anchorX: anchorX as "left" | "right",
      fillOpacity: 2 - 2 * diff,
    }),
    [anchorX, diff]
  );

  const titleProps = useMemo(
    () => ({
      ...textProps,
      font: "/soria-font.ttf",
      fontSize: 0.6,
      maxWidth: 3,
    }),
    [textProps]
  );

  return (
    <group position={point.point} scale={isMobile ? 0.35 : 0.6}>
      <Box
        args={[0.2, 0.2, 0.2]}
        position={[0, 0, -0.1]}
        scale={[1 - diff, 1 - diff, 1 - diff]}
      >
        <meshBasicMaterial color="white" wireframe />
        <Edges color="white" lineWidth={1.5} />
      </Box>
      <group>
        <group position={labelOffset}>
          <Text
            {...titleProps}
            fontSize={0.56}
            maxWidth={3.2}
            position={[0, -diff / 2, 0]}
          >
            {point.title}
          </Text>
        </group>
      </group>
    </group>
  );
}

// drei only listens to the ScrollControls element that is "connected" to the
// canvas events, and the page-level ScrollControls keeps that connection. The
// work portal therefore tracks its own scroll element and smooths it here.
const workScrollState = { target: 0, offset: 0 };

function TimelineCurve({ progress }: { progress: number }) {
  const { camera } = useThree();
  const isWorkActive = usePortalStore((s) => s.activePortalId === "work");
  const milestones = useMemo(() => EXPERIENCE_MILESTONES, []);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        milestones.map((m) => m.point),
        false
      ),
    [milestones]
  );
  const allPoints = useMemo(() => curve.getPoints(500), [curve]);
  const activePoints = useMemo(
    () => allPoints.slice(0, Math.max(1, Math.ceil(progress * allPoints.length))),
    [allPoints, progress]
  );
  const visibleMilestones = useMemo(
    () =>
      milestones.slice(
        0,
        Math.max(1, Math.round(progress * (milestones.length - 1) + 1))
      ),
    [milestones, progress]
  );

  const [guidePoints, setGuidePoints] = useState<THREE.Vector3[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nodesGroupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (isWorkActive) {
      const liveProgress = workScrollState.offset;
      const pt = curve.getPoint(liveProgress);
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        (isMobile ? -1 : -2) + pt.x,
        4,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        -39 + pt.z,
        4,
        delta
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        13 - pt.y,
        4,
        delta
      );
    }
  });

  useEffect(() => {
    const tl = gsap.timeline();
    if (nodesGroupRef.current) {
      tl.to(nodesGroupRef.current.scale, {
        x: isWorkActive ? 1 : 0,
        y: isWorkActive ? 1 : 0,
        z: isWorkActive ? 1 : 0,
        duration: 1,
        delay: isWorkActive ? 0.4 : 0,
      });
      tl.to(
        nodesGroupRef.current.position,
        {
          y: isWorkActive ? 0 : -2,
          duration: 1,
          delay: isWorkActive ? 0.4 : 0,
        },
        0
      );
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    if (isWorkActive) {
      let step = 0;
      if (intervalRef.current) clearInterval(intervalRef.current);
      timeoutId = setTimeout(() => {
        intervalRef.current = setInterval(() => {
          const frac = step++ / 100;
          setGuidePoints(
            allPoints.slice(0, Math.max(1, Math.ceil(frac * allPoints.length)))
          );
          if (step > 100 && intervalRef.current) {
            clearInterval(intervalRef.current);
          }
        }, 10);
      }, 1000);
    } else {
      setGuidePoints([]);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isWorkActive, allPoints]);

  return (
    <group position={[0, -0.1, -0.1]}>
      <Line points={activePoints} color="white" lineWidth={3} />
      {guidePoints.length > 0 && (
        <Line
          points={guidePoints}
          color="white"
          lineWidth={0.5}
          dashed
          dashSize={0.25}
          gapSize={0.25}
        />
      )}
      <group ref={nodesGroupRef}>
        {visibleMilestones.map((point, idx) => {
          const diff = Math.min(
            2 * Math.max(idx - progress * (milestones.length - 1), 0),
            1
          );
          return <MilestoneNode key={point.title} point={point} diff={diff} />;
        })}
      </group>
    </group>
  );
}

function WorkPortalController() {
  const isWorkActive = usePortalStore((s) => s.activePortalId === "work");
  const workScroll = useScroll();
  const setScrollProgress = useScrollStore((s) => s.setScrollProgress);
  const [curveProgress, setCurveProgress] = useState(0);

  useEffect(() => {
    if (!workScroll?.el) return;
    const el = workScroll.el;
    el.scrollTop = 0;
    workScrollState.target = 0;
    workScrollState.offset = 0;
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      workScrollState.target = max > 0 ? THREE.MathUtils.clamp(el.scrollTop / max, 0, 1) : 0;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    if (isWorkActive) {
      el.style.overflowY = "auto";
      el.style.pointerEvents = "auto";
      el.style.zIndex = "1";
      setScrollProgress(0);
      setCurveProgress(0);
    } else {
      el.style.overflowY = "hidden";
      el.style.pointerEvents = "none";
      el.style.zIndex = "-1";
      setCurveProgress(0);
    }
    return () => el.removeEventListener("scroll", onScroll);
  }, [isWorkActive, workScroll, setScrollProgress]);

  useFrame((_state, delta) => {
    if (!isWorkActive) return;
    workScrollState.offset = THREE.MathUtils.damp(
      workScrollState.offset,
      workScrollState.target,
      3,
      delta
    );
    const p = workScrollState.offset;
    setScrollProgress(p);
    setCurveProgress((prev) => (Math.abs(prev - p) > 0.003 ? p : prev));
  });

  return <TimelineCurve progress={isWorkActive ? curveProgress : 0} />;
}

function WorkTimelinePortal() {
  return (
    <group>
      <mesh receiveShadow>
        <planeGeometry args={[4, 4, 1]} />
        <shadowMaterial opacity={0.1} />
      </mesh>
      <ScrollControls
        style={{ zIndex: -1, overflowY: "hidden", pointerEvents: "none" }}
        pages={2}
        maxSpeed={0.4}
      >
        <DaliModel
          scale={new THREE.Vector3(5, 5, 5)}
          position={new THREE.Vector3(0, -6, 1)}
        />
        <WorkPortalController />
      </ScrollControls>
    </group>
  );
}

function ProjectCard({
  project,
  index,
  position,
  rotation,
  activeId,
  onClick,
}: {
  project: ProjectItem;
  index: number;
  position: [number, number, number];
  rotation: [number, number, number];
  activeId: number | null;
  onClick: () => void;
}) {
  const cardRef = useRef<THREE.Group>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [hovered, setHovered] = useState(false);

  const isProjectsPortalOpen = usePortalStore(
    (s) => s.activePortalId === "projects"
  );
  const setActiveShowcase = usePortalStore((s) => s.setActiveShowcase);

  const soriaStyle = useMemo(
    () => ({ font: "/soria-font.ttf", color: "black" }),
    []
  );
  const vercettiStyle = useMemo(
    () => ({
      font: "/Vercetti-Regular.woff",
      color: "black",
      anchorX: "left" as const,
      anchorY: "top" as const,
    }),
    []
  );

  useEffect(() => {
    if (!cardRef.current) return;
    timelineRef.current?.kill();
    const [backingMesh, titleText, eyebrowGroup, subtextMesh] =
      cardRef.current.children as [
        THREE.Mesh,
        THREE.Object3D,
        THREE.Object3D,
        THREE.Object3D
      ];

    const tl = gsap.timeline();
    timelineRef.current = tl;
    tl.to(cardRef.current.position, { z: hovered ? 1 : 0, duration: 0.2 }, 0)
      .to(cardRef.current.position, { y: hovered ? 0.4 : 0 }, 0)
      .to(
        cardRef.current.scale,
        {
          x: hovered ? 1.3 : 1,
          y: hovered ? 1.3 : 1,
          z: hovered ? 1.3 : 1,
        },
        0
      )
      .to(titleText.position, { y: hovered ? 0.7 : -0.8 }, 0)
      .to(subtextMesh.position, { y: hovered ? 0.7 : 0 }, 0)
      .to(subtextMesh, { fillOpacity: hovered ? 1 : 0, duration: 0.4 }, 0)
      .to(eyebrowGroup.position, { y: hovered ? 2.6 : 1.4 }, 0)
      .to(backingMesh.scale, { y: hovered ? 2 : 1 }, 0)
      .to(backingMesh.material, { opacity: hovered ? 0.95 : 0.3 }, 0)
      .to(backingMesh.position, { y: hovered ? 1 : 0 }, 0);
  }, [hovered]);

  useEffect(() => {
    if (isMobile) {
      setHovered(activeId === index);
    }
  }, [activeId, index]);

  useEffect(() => {
    if (cardRef.current) {
      gsap.to(cardRef.current.position, {
        y: isProjectsPortalOpen ? 0 : -10,
        duration: 1,
        delay: isProjectsPortalOpen ? 0.1 * index : 0,
      });
    }
  }, [isProjectsPortalOpen, index]);

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
        if (project.slug) {
          setActiveShowcase(project.slug);
        } else if (project.url) {
          window.open(project.url, "_blank", "noopener,noreferrer");
        }
      }}
      onPointerOver={() => {
        if (!isMobile && isProjectsPortalOpen) {
          setHovered(true);
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => {
        if (!isMobile && isProjectsPortalOpen) {
          setHovered(false);
          document.body.style.cursor = "auto";
        }
      }}
    >
      <group ref={cardRef}>
        <mesh>
          <planeGeometry args={[4.2, 2, 1]} />
          <meshBasicMaterial color="#FFF" transparent opacity={0.3} />
          <Edges color="black" lineWidth={1.5} />
        </mesh>

        <Text
          {...soriaStyle}
          position={[-1.9, -0.8, 0.101]}
          anchorX="left"
          anchorY="bottom"
          maxWidth={4}
          fontSize={0.72}
        >
          {project.title}
        </Text>

        {/* Empty placeholder keeps the child order the hover timeline expects. */}
        <group position={[0, 1, 0.05]} />

        <Text
          {...vercettiStyle}
          maxWidth={3.8}
          position={[-1.9, 2.3, 0.1]}
          fontSize={0.2}
          fillOpacity={0}
        >
          {project.subtext}
        </Text>
      </group>
    </group>
  );
}

/** A slot waiting for the next repository: just the frame, rising with the rest. */
function EmptySlot({
  index,
  position,
  rotation,
}: {
  index: number;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const ref = useRef<THREE.Group>(null);
  const isProjectsPortalOpen = usePortalStore((s) => s.activePortalId === "projects");

  useEffect(() => {
    if (ref.current) {
      gsap.to(ref.current.position, {
        y: isProjectsPortalOpen ? 0 : -10,
        duration: 1,
        delay: isProjectsPortalOpen ? 0.1 * index : 0,
      });
    }
  }, [isProjectsPortalOpen, index]);

  return (
    <group position={position} rotation={rotation}>
      <group ref={ref}>
        <mesh>
          <planeGeometry args={[4.2, 2, 1]} />
          <meshBasicMaterial color="#FFF" transparent opacity={0.08} />
          <Edges color="black" lineWidth={1} transparent opacity={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function ProjectsArc() {
  const [activeCardIdx, setActiveCardIdx] = useState<number | null>(null);
  const isProjectsPortalOpen = usePortalStore(
    (s) => s.activePortalId === "projects"
  );
  const projects = useRepoStore((s) => s.projects);
  const loadRepos = useRepoStore((s) => s.load);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  useEffect(() => {
    if (!isProjectsPortalOpen) {
      setActiveCardIdx(null);
    }
  }, [isProjectsPortalOpen]);

  const cards = useMemo(() => {
    // Repositories fill the slots from the left; the rest wait, empty, for the next push.
    const slots = Array.from({ length: PROJECT_SLOTS }, (_, i) => projects?.[i] ?? null);
    const count = slots.length;
    const startAngle = Math.PI * 0.16;
    const endAngle = Math.PI * 0.84;
    return slots.map((project, idx) => {
      const angle =
        startAngle +
        ((endAngle - startAngle) / Math.max(count - 1, 1)) * idx;
      const z = -13 * Math.sin(angle);
      const x = -13 * Math.cos(angle);
      const rotY = Math.PI / 2 - angle;

      if (!project) {
        return (
          <EmptySlot
            key={`empty-${idx}`}
            index={idx}
            position={[x, 1, z]}
            rotation={[0, rotY, 0]}
          />
        );
      }

      return (
        <ProjectCard
          key={project.slug}
          project={project}
          index={idx}
          position={[x, 1, z]}
          rotation={[0, rotY, 0]}
          activeId={activeCardIdx}
          onClick={() => {
            if (isMobile) {
              setActiveCardIdx(idx === activeCardIdx ? null : idx);
            }
          }}
        />
      );
    });
  }, [activeCardIdx, projects]);

  return <group rotation={[0, 0, 0]}>{cards}</group>;
}

function TouchPanRig() {
  const { camera } = useThree();
  const touchStart = useRef({ x: 0, y: 0 });
  const rotStart = useRef({ x: 0, y: 0 });
  const targetRot = useRef({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    rotStart.current = { x: camera.rotation.y, y: camera.rotation.x };
    targetRot.current = { x: camera.rotation.y, y: camera.rotation.x };
  }, [camera]);

  useFrame(() => {
    if (camera) {
      camera.rotation.y += (targetRot.current.x - camera.rotation.y) * 0.05;
      camera.rotation.x += (targetRot.current.y - camera.rotation.x) * 0.05;
      camera.updateProjectionMatrix();
    }
  });

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        setDragging(true);
        touchStart.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
        rotStart.current = { ...targetRot.current };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!dragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStart.current.x;
      const next = rotStart.current.x + 0.005 * dx;
      const limit = Math.PI / 3;
      targetRot.current.x = Math.max(Math.min(next, limit), -limit);
    };
    const onTouchEnd = () => {
      if (dragging) setDragging(false);
    };

    document.addEventListener("touchstart", onTouchStart, { passive: false });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd);

    const timer = setInterval(() => {
      if (!dragging && Math.abs(targetRot.current.x - camera.rotation.y) < 0.001) {
        rotStart.current = { x: camera.rotation.y, y: camera.rotation.x };
      }
    }, 100);

    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      clearInterval(timer);
    };
  }, [camera, dragging]);

  return null;
}

function ProjectsGalleryPortal() {
  const { camera } = useThree();
  const isProjectsActive = usePortalStore(
    (s) => s.activePortalId === "projects"
  );

  useEffect(() => {
    if (isProjectsActive) {
      if (isMobile) {
        gsap.to(camera.position, { z: 11.5, y: -39, x: 1, duration: 1 });
      } else {
        gsap.to(camera.position, { y: -39, x: 2, duration: 1 });
      }
    }
  }, [isProjectsActive, camera]);

  useFrame((state, delta) => {
    if (isProjectsActive && !isMobile) {
      camera.rotation.y = THREE.MathUtils.lerp(
        camera.rotation.y,
        -(state.pointer.x * Math.PI) / 4,
        0.03
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        11.5 - THREE.MathUtils.clamp(state.pointer.y, -1, 1) * 0.25,
        7,
        delta
      );
    }
  });

  return (
    <group>
      <WandererModel
        rotation={[0, Math.PI / 6, 0]}
        scale={[1.5, 1.5, 1.5]}
        position={[0, -1, -1]}
      />
      <ProjectsArc />
      {isProjectsActive && isMobile && <TouchPanRig />}
    </group>
  );
}

export function ExperienceSection() {
  const headingRef = useRef<THREE.Group>(null);
  const portalsGroupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const isPortalOpen = usePortalStore((s) => Boolean(s.activePortalId));

  useFrame((_state, delta) => {
    const enterRange = scroll.range(0.8, 0.2);
    const fadeRange = scroll.range(0.7, 0.2);

    if (portalsGroupRef.current && !isPortalOpen) {
      portalsGroupRef.current.position.y = enterRange > 0 ? -1 : -30;
      portalsGroupRef.current.visible = enterRange > 0;
    }

    if (headingRef.current) {
      headingRef.current.children.forEach((letterObj, idx) => {
        const targetY = Math.max(Math.min((1 - enterRange) * (10 - idx), 10), 0.5);
        letterObj.position.y = THREE.MathUtils.damp(
          letterObj.position.y,
          targetY,
          7,
          delta
        );
        const textMesh = letterObj as unknown as { fillOpacity: number };
        textMesh.fillOpacity = fadeRange;
      });
    }
  });

  return (
    <group
      position={[0, -41.5, 12]}
      rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
    >
      <group rotation={[0, 0, Math.PI / 2]}>
        <group
          ref={headingRef}
          position={[isMobile ? -1.8 : -3.6, 2, -2]}
        >
          {"EXPERIENCE".split("").map((letter, idx) => {
            const spacing = isMobile ? 0.4 : 0.8;
            return (
              <Text
                key={idx}
                font="/soria-font.ttf"
                fontSize={0.4}
                color="white"
                position={[idx * spacing, 2, 1]}
              >
                {letter}
              </Text>
            );
          })}
        </group>

        <group position={[0, -1, 0]} ref={portalsGroupRef}>
          <PortalFrame
            title="FROM C++ TO AI"
            id="work"
            color="#b9c6d6"
            textAlign="left"
            position={new THREE.Vector3(isMobile ? -1 : -2, 0, isMobile ? 0.4 : 0)}
          >
            <WorkTimelinePortal />
          </PortalFrame>
          <PortalFrame
            title="SYSTEMS LAB"
            id="projects"
            color="#bdd1e3"
            textAlign="right"
            position={new THREE.Vector3(isMobile ? 1 : 2, 0, 0)}
          >
            <ProjectsGalleryPortal />
          </PortalFrame>
        </group>
      </group>
    </group>
  );
}
