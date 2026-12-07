import { NextResponse } from "next/server";
import {
  DEVELOPER_PROFILE,
  PROJECT_SHOWCASES,
  PROJECT_SLOTS,
  REPO_OVERRIDES,
  type ProjectItem,
} from "@/data/portfolioData";

/**
 * The Systems Lab cards, rebuilt from GitHub. Vercel serves this from cache
 * and refreshes it in the background every half hour, so a new or updated
 * repository shows up on the site without a redeploy.
 */
export const revalidate = 1800;

const REFRESH = { next: { revalidate } };
const API = "https://api.github.com";

interface Repo {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
}

interface Deployment {
  id: number;
  environment: string;
  creator?: { login?: string } | null;
}

interface DeploymentStatus {
  state: string;
  environment_url?: string;
}

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  // Optional: a read-only token raises GitHub's rate limit from 60 to 5,000 an hour.
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function github<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { headers: headers(), ...REFRESH, signal: AbortSignal.timeout(8000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

function httpsUrl(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    return url.protocol === "https:" ? url.toString().replace(/\/$/, "") : undefined;
  } catch {
    return undefined;
  }
}

/** True if a URL answers publicly (not a 404 or a Vercel login wall). */
async function answers(url: string) {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "follow", ...REFRESH, signal: AbortSignal.timeout(6000) });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Where the project lives on the web. In order: a manual override, the
 * repository's Website field, then the production deployment Vercel
 * reported back to GitHub.
 */
async function liveUrlFor(repo: Repo): Promise<{ url?: string; vercel: boolean }> {
  const override = httpsUrl(REPO_OVERRIDES[repo.name]?.liveUrl);
  if (override) return { url: override, vercel: override.includes(".vercel.app") };

  const homepage = httpsUrl(repo.homepage);
  if (homepage) return { url: homepage, vercel: homepage.includes(".vercel.app") };

  const deployments = await github<Deployment[]>(`/repos/${repo.full_name}/deployments?per_page=20`);
  const production = deployments?.find((d) => /production/i.test(d.environment));
  if (!production) return { vercel: false };
  const vercel = /vercel/i.test(production.creator?.login ?? "");

  // Vercel names the production domain after the project, which is normally the repo.
  if (vercel) {
    const guess = `https://${repo.name.toLowerCase().replace(/[^a-z0-9-]/g, "-")}.vercel.app`;
    if (await answers(guess)) return { url: guess, vercel: true };
  }

  const statuses = await github<DeploymentStatus[]>(
    `/repos/${repo.full_name}/deployments/${production.id}/statuses?per_page=5`
  );
  const url = httpsUrl(statuses?.find((s) => s.state === "success" && s.environment_url)?.environment_url);
  if (url && (await answers(url))) return { url, vercel: vercel || url.includes(".vercel.app") };
  return { vercel: false };
}

function titleFor(name: string) {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

async function toProject(repo: Repo): Promise<ProjectItem> {
  const live = await liveUrlFor(repo);
  const curated = PROJECT_SHOWCASES.find(
    (p) => p.slug === repo.name.toLowerCase() || p.repoUrl?.toLowerCase().endsWith(`/${repo.name.toLowerCase()}`)
  );
  const eyebrow = live.vercel ? "Live on Vercel" : live.url ? "Live" : repo.language ?? "Repository";
  const base: ProjectItem = {
    title: titleFor(repo.name),
    date: eyebrow,
    subtext: repo.description ?? "Fresh from GitHub.",
    slug: `repo-${repo.name.toLowerCase()}`,
    url: live.url ?? repo.html_url,
    stack: [repo.language, ...(repo.topics ?? [])].filter((s): s is string => Boolean(s)).slice(0, 5),
    highlights: [],
    repoUrl: repo.html_url,
    liveUrl: live.url,
    isVercel: live.vercel,
    image: `https://opengraph.githubassets.com/${encodeURIComponent(repo.pushed_at)}/${repo.full_name}`,
    fromRepo: true,
  };
  // Hand-written details win where they exist; the links always come from GitHub.
  return curated
    ? { ...curated, date: eyebrow, url: base.url, repoUrl: repo.html_url, liveUrl: live.url, isVercel: live.vercel, fromRepo: true }
    : base;
}

export async function GET() {
  const user = DEVELOPER_PROFILE.github;
  const repos = await github<Repo[]>(`/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed&type=owner`);
  if (!repos) {
    return NextResponse.json({ projects: [], ok: false }, { headers: { "Cache-Control": "no-store" } });
  }

  const top = repos
    .filter((r) => !r.fork && !r.archived && !r.private)
    .filter((r) => r.name.toLowerCase() !== user.toLowerCase()) // the profile README repo
    .filter((r) => !REPO_OVERRIDES[r.name]?.hide)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .slice(0, PROJECT_SLOTS * 2);

  const projects = await Promise.all(top.map(toProject));
  // Deployed projects first, then by stars and recent work, as ranked above.
  projects.sort((a, b) => Number(Boolean(b.liveUrl)) - Number(Boolean(a.liveUrl)));

  return NextResponse.json({ projects: projects.slice(0, PROJECT_SLOTS), ok: true });
}
