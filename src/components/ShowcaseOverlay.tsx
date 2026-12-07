"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import {
  PROJECT_SHOWCASES,
  type ProjectItem,
} from "@/data/portfolioData";
import { usePortalStore, useRepoStore, useThemeStore } from "@/store/portfolioStore";
import { Starfield } from "./HeroScene";

interface ShowcaseResponse {
  images: string[];
  project: ProjectItem | null;
}

export function ShowcaseOverlay() {
  const activeShowcase = usePortalStore((s) => s.activeShowcase);
  const setActiveShowcase = usePortalStore((s) => s.setActiveShowcase);
  const { theme } = useThemeStore();

  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [mounted, setMounted] = useState(false);

  const lastPointerRef = useRef({ x: 0, y: 0 });
  const overlayRef = useRef<HTMLDivElement>(null);
  const headerContentRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLElement>(null);

  const repoProjects = useRepoStore((s) => s.projects);
  const project =
    repoProjects?.find((p) => p.slug === activeShowcase) ??
    PROJECT_SHOWCASES.find((p) => p.slug === activeShowcase);
  const isDark = theme.type === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeShowcase && project && !PROJECT_SHOWCASES.some((p) => p.slug === activeShowcase)) {
      // Straight from GitHub: the repository's preview card is the gallery.
      setImages(project.image ? [project.image] : []);
      setLoading(false);
    } else if (activeShowcase) {
      setLoading(true);
      fetch(`/api/showcase/${encodeURIComponent(activeShowcase)}`)
        .then((res) => res.json() as Promise<ShowcaseResponse>)
        .then((data) => {
          setImages(data.images || []);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Showcase fetch error:", err);
          setLoading(false);
        });
    }

    if (activeShowcase) {
      if (overlayRef.current) {
        gsap.set(overlayRef.current, { autoAlpha: 0 });
        gsap.to(overlayRef.current, {
          autoAlpha: 1,
          duration: 0.8,
          ease: "power3.out",
        });
      }
      if (headerContentRef.current) {
        gsap.fromTo(
          headerContentRef.current,
          { y: 60, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.2, delay: 0.2, ease: "expo.out" }
        );
      }
    } else {
      setImages([]);
      setLightboxImage(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeShowcase, Boolean(project)]);

  useEffect(() => {
    if (!loading && images.length > 0 && gridRef.current) {
      const items = gridRef.current.querySelectorAll(".gallery-item");
      gsap.fromTo(
        items,
        { y: 40, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1, ease: "power4.out", delay: 0.4 }
      );
    }
  }, [loading, images]);

  const closeOverlay = () => {
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        autoAlpha: 0,
        duration: 0.6,
        ease: "power3.inOut",
        onComplete: () => setActiveShowcase(null),
      });
    } else {
      setActiveShowcase(null);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxImage) {
          setLightboxImage(null);
          setZoom(1);
          setPan({ x: 0, y: 0 });
        } else if (activeShowcase) {
          closeOverlay();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxImage, activeShowcase]);

  if (!activeShowcase || !project) return null;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[100] overflow-hidden transition-colors duration-1000 ${
        mounted && isDark
          ? "bg-[#121212] text-white"
          : mounted && !isDark
          ? "bg-[#0690d4] text-white"
          : "bg-transparent"
      }`}
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .showcase-scrollbar::-webkit-scrollbar { width: 6px; }
          .showcase-scrollbar::-webkit-scrollbar-track {
            background: transparent;
            margin-top: 25vh;
            margin-bottom: 25vh;
          }
          .showcase-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.3);
            border-radius: 10px;
          }
          .showcase-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.5);
          }
        `,
        }}
      />

      {/* Inset 3px Border */}
      <div
        className="absolute inset-3 md:inset-4 z-[150] pointer-events-none"
        style={{ border: "3px solid rgba(255, 255, 255, 0.5)" }}
      />

      {/* Background Starry 3D Canvas */}
      <div className="absolute inset-3 md:inset-4 z-0 overflow-hidden pointer-events-none">
        <Canvas camera={{ position: [0, 0, 20], fov: 50 }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Starfield />
            <ambientLight intensity={isDark ? 5 : 6} />
          </Suspense>
        </Canvas>
        {!isDark && (
          <div
            className="absolute inset-0 transition-colors duration-1000"
            style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
          />
        )}
      </div>

      {/* Film Grain Overlay */}
      <div
        className="absolute inset-3 md:inset-4 opacity-[0.06] pointer-events-none z-[5]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Scrollable Showcase Container */}
      <div className="absolute inset-3 md:inset-4 z-10 overflow-y-auto showcase-scrollbar">
        <div
          ref={headerContentRef}
          className="relative min-h-screen max-w-7xl mx-auto pt-24 pb-32 px-6 md:px-12 lg:px-24"
        >
          <header className="mb-14 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-white/60 mb-4 font-sans">
              {project.date}
            </p>
            <h1
              className="text-6xl md:text-[7rem] font-serif mb-6 tracking-tighter leading-[0.88] drop-shadow-sm"
              style={{ fontFamily: "var(--font-soria), serif" }}
            >
              {project.title}
            </h1>
            <div className="w-12 h-[1px] mx-auto mb-6 bg-white/30" />
            <p className="text-xl md:text-2xl font-sans opacity-80 max-w-2xl mx-auto leading-relaxed font-extralight tracking-tight">
              {project.subtext}
            </p>

            {/* Tech Stack & Highlights */}
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-4 py-1.5 rounded-full border border-white/20 bg-white/10 text-[11px] uppercase tracking-[0.2em] font-sans"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-8 max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              {project.highlights.map((bullet, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-sm text-xs leading-relaxed text-white/85"
                >
                  {bullet}
                </div>
              ))}
            </div>

            {(project.liveUrl || project.repoUrl) && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-3.5 rounded-full bg-white text-[#0b1a26] text-xs uppercase tracking-[0.3em] font-semibold hover:scale-[1.04] transition-transform"
                  >
                    {project.isVercel ? "Open on Vercel" : "Open live site"} ↗
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-3.5 rounded-full border border-white/40 text-xs uppercase tracking-[0.3em] hover:bg-white/10 transition-colors"
                  >
                    Source
                  </a>
                )}
              </div>
            )}
          </header>

          {project.liveUrl && (
            <section className="mb-20">
              <div className="mx-auto max-w-5xl overflow-hidden rounded-[1.5rem] border border-white/20 bg-black/30 shadow-2xl">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-white/10">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/30" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-3 truncate text-[11px] tracking-wider text-white/70 hover:text-white"
                  >
                    {project.liveUrl.replace(/^https:\/\//, "")}
                  </a>
                </div>
                <iframe
                  src={project.liveUrl}
                  title={`${project.title} live preview`}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  className="block w-full aspect-[16/10] bg-white"
                />
              </div>
            </section>
          )}

          <main ref={gridRef}>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="aspect-[16/10] animate-pulse rounded-3xl bg-white/5"
                  />
                ))}
              </div>
            ) : images.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
                {images.map((src, idx) => (
                  <div
                    key={src}
                    className="gallery-item group relative cursor-pointer overflow-hidden rounded-[2rem] bg-white/[0.04] border border-white/10 transition-all duration-700"
                    onClick={() => {
                      setLightboxImage(src);
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    style={{ opacity: 0 }}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={src}
                        alt={`${project.title} preview ${idx + 1}`}
                        fill
                        className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100 flex items-center justify-center">
                        <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500 backdrop-blur-xl bg-white/10 px-8 py-3 rounded-full border border-white/20">
                          <span className="text-white text-[10px] font-bold uppercase tracking-[0.3em]">
                            Inspect Build
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center border border-dashed rounded-[3rem] border-white/15">
                <h3 className="text-3xl font-serif opacity-40 mb-3">
                  Architecture Overview
                </h3>
                <p className="opacity-60 text-xs tracking-widest uppercase">
                  Built by Shourya Tiwari · India
                </p>
              </div>
            )}
          </main>

          <footer className="mt-28 pt-12 flex flex-col items-center gap-6 text-white/40 text-center">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs uppercase tracking-[0.3em] hover:text-white transition-colors underline underline-offset-8"
              >
                Explore @shouryatiwari07 on GitHub
              </a>
            )}
            <button
              onClick={closeOverlay}
              className="group text-[10px] uppercase tracking-[0.4em] font-black underline underline-offset-[12px] decoration-white/0 hover:decoration-white/20 transition-all hover:text-white"
            >
              Return to Space
            </button>
          </footer>
        </div>
      </div>

      {/* Top-Left Animated X Close Button */}
      <button
        aria-label="Close showcase"
        className="fixed top-12 left-12 z-[110] group p-4 pointer-events-auto flex items-center justify-center w-12 h-12"
        onClick={closeOverlay}
      >
        <span className="absolute w-8 h-[0.5px] transition-transform rotate-45 group-hover:rotate-[135deg] bg-white" />
        <span className="absolute w-8 h-[0.5px] transition-transform -rotate-45 group-hover:rotate-45 bg-white" />
      </button>

      {/* Zoom & Pan Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center backdrop-blur-3xl overflow-hidden"
          onClick={() => {
            setLightboxImage(null);
            setZoom(1);
          }}
          onMouseMove={(e) => {
            if (dragging && zoom > 1) {
              const dx = e.clientX - lastPointerRef.current.x;
              const dy = e.clientY - lastPointerRef.current.y;
              setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
              lastPointerRef.current = { x: e.clientX, y: e.clientY };
            }
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
        >
          <div
            className="relative w-full h-full p-4 md:p-12 transition-transform duration-500 flex items-center justify-center"
            style={{
              transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${
                pan.y / zoom
              }px)`,
              cursor: zoom > 1 ? (dragging ? "grabbing" : "grab") : "zoom-in",
            }}
            onClick={(e) => {
              e.stopPropagation();
              setZoom((z) => (z === 1 ? 2.5 : 1));
              setPan({ x: 0, y: 0 });
            }}
            onMouseDown={(e) => {
              if (zoom > 1) {
                setDragging(true);
                lastPointerRef.current = { x: e.clientX, y: e.clientY };
              }
            }}
          >
            <div className="relative w-full h-full max-w-7xl">
              <Image
                src={lightboxImage}
                alt="Fullscreen preview"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          <div className="absolute top-12 right-12 flex items-center gap-4 z-[210] bg-black/40 backdrop-blur-2xl p-2 rounded-full border border-white/10 shadow-2xl">
            <button
              aria-label="Zoom out"
              className="text-white/60 hover:text-white text-2xl font-light transition-colors w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10"
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => Math.max(1, z - 0.5));
              }}
            >
              −
            </button>
            <button
              aria-label="Zoom in"
              className="text-white/60 hover:text-white text-2xl font-light transition-colors w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10"
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => Math.min(5, z + 0.5));
              }}
            >
              +
            </button>
            <div className="w-[1px] h-6 bg-white/10 mx-1" />
            <button
              aria-label="Close lightbox"
              className="text-white/60 hover:text-white text-3xl font-thin transition-all w-10 h-10 flex items-center justify-center hover:rotate-90"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxImage(null);
                setZoom(1);
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
