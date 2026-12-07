import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { PROJECT_SHOWCASES } from "@/data/portfolioData";

const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = PROJECT_SHOWCASES.find((item) => item.slug === slug);
  if (!project) {
    return NextResponse.json(
      { images: [], project: null },
      { status: 404 }
    );
  }

  const projectDir = path.join(process.cwd(), "public", "projects", slug);
  let images: string[] = [];

  if (fs.existsSync(projectDir)) {
    images = fs
      .readdirSync(projectDir)
      .filter((file) =>
        ALLOWED_EXTENSIONS.has(path.extname(file).toLowerCase())
      )
      .sort()
      .map((file) => `/projects/${slug}/${encodeURIComponent(file)}`);
  }

  return NextResponse.json({
    images,
    project,
  });
}
