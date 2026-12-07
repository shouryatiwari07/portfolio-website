import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProjectItem } from "@/data/portfolioData";

export type PortalId = "work" | "projects";

interface PortalState {
  activePortalId: PortalId | null;
  activeShowcase: string | null;
  setActivePortal: (id: PortalId | null) => void;
  setActiveShowcase: (slug: string | null) => void;
}

export const usePortalStore = create<PortalState>((set) => ({
  activePortalId: null,
  activeShowcase: null,
  setActivePortal: (id) => set({ activePortalId: id }),
  setActiveShowcase: (slug) => set({ activeShowcase: slug }),
}));

interface RepoState {
  /** Projects synced from GitHub; null until the first answer arrives. */
  projects: ProjectItem[] | null;
  load: () => void;
}

let repoRequest: Promise<void> | null = null;

export const useRepoStore = create<RepoState>((set) => ({
  projects: null,
  load: () => {
    repoRequest ??= fetch("/api/repos")
      .then((res) => res.json() as Promise<{ projects?: ProjectItem[] }>)
      .then((data) => set({ projects: Array.isArray(data.projects) ? data.projects : [] }))
      .catch(() => set({ projects: [] }));
  },
}));

interface ScrollState {
  scrollProgress: number;
  setScrollProgress: (progress: number) => void;
}

export const useScrollStore = create<ScrollState>((set) => ({
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
}));

export interface ThemeOption {
  type: "light" | "dark";
  color: string;
}

const THEMES: ThemeOption[] = [
  { type: "light", color: "#0690d4" },
  { type: "dark", color: "#121212" },
];

interface ThemeState {
  themes: ThemeOption[];
  theme: ThemeOption;
  nextTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themes: [...THEMES],
      theme: THEMES[0],
      nextTheme: () => {
        const themes = get().themes;
        const currentIndex = themes.findIndex(
          (t) => t.type === get().theme.type
        );
        const nextIndex = (currentIndex + 1) % themes.length;
        set({ theme: themes[nextIndex] });
      },
    }),
    {
      name: "theme-storage",
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);
