import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { parse } from "yaml";
import type { BlogPost } from "./blog";
import { isSafeUrl, renderMarkdown } from "./markdown";

export type AreaFaq = {
  question: string;
  answer: string;
};

export type AreaPage = {
  slug: string;
  title: string;
  description: string;
  area: string;
  date: string;
  coverImage: string;
  coverImageAlt: string;
  nearby: string[];
  faqs: AreaFaq[];
  html: string;
};

const areasDirectory = path.join(process.cwd(), "content/areas");
const COVER_IMAGE =
  /^\/images\/(?:IMG_11(?:8[4-9]|9[0-6])\.JPEG|covers\/[a-z0-9]+(?:-[a-z0-9]+)*\.jpg)$/;

function plainAnswer(markdown: string) {
  return markdown
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/[#>*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFaqs(markdown: string): AreaFaq[] {
  const faqs: AreaFaq[] = [];
  let inFaq = false;
  let question: string | null = null;
  let lines: string[] = [];

  const flush = () => {
    if (!question) return;
    const answer = plainAnswer(lines.join("\n"));
    if (answer) faqs.push({ question, answer });
    question = null;
    lines = [];
  };

  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (heading?.[1] === "##") {
      flush();
      inFaq = /frequently asked questions|^faq$/i.test(heading[2].trim());
      continue;
    }
    if (!inFaq) continue;
    if (heading?.[1] === "###") {
      flush();
      question = heading[2].trim();
      continue;
    }
    if (question) lines.push(line);
  }
  flush();
  return faqs;
}

export function parseArea(raw: string, source: string): AreaPage {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    throw new Error(`${source}: Markdown must start with YAML frontmatter.`);
  }
  const data: unknown = parse(match[1]);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${source}: frontmatter must be a mapping.`);
  }
  const fields = data as Record<string, unknown>;
  const string = (key: string) =>
    typeof fields[key] === "string" ? fields[key].trim() : "";
  const required = (key: string) => {
    const value = string(key);
    if (!value) throw new Error(`${source}: missing ${key}.`);
    return value;
  };
  const slug = required("slug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${source}: use a lowercase, hyphenated slug.`);
  }
  const description = required("description");
  if (description.length > 160) {
    throw new Error(
      `${source}: description must be 160 characters or fewer.`,
    );
  }
  const date = required("date");
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`${source}: date must be a valid YYYY-MM-DD date.`);
  }
  const coverImage = required("coverImage");
  const coverImageAlt = required("coverImageAlt");
  if (!COVER_IMAGE.test(coverImage) || !isSafeUrl(coverImage, true)) {
    throw new Error(
      `${source}: coverImage must be /images/covers/<slug>.jpg or one of /images/IMG_1184.JPEG through /images/IMG_1196.JPEG.`,
    );
  }
  if (!Array.isArray(fields.nearby)) {
    throw new Error(`${source}: nearby must be a list of area names.`);
  }
  const nearby = fields.nearby.map((item) => {
    if (typeof item !== "string" || !item.trim()) {
      throw new Error(`${source}: nearby must be a list of area names.`);
    }
    return item.trim();
  });
  const content = raw.slice(match[0].length).trim();
  if (!content) throw new Error(`${source}: article body is empty.`);
  return {
    slug,
    title: required("title"),
    description,
    area: required("area"),
    date,
    coverImage,
    coverImageAlt,
    nearby,
    faqs: extractFaqs(content),
    html: renderMarkdown(content),
  };
}

export const getAllAreas = cache(async (): Promise<AreaPage[]> => {
  let files: string[] = [];
  try {
    files = (await readdir(areasDirectory)).filter(
      (file) => file.endsWith(".md") && file !== "README.md",
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const areas = await Promise.all(
    files.map(async (file) =>
      parseArea(await readFile(path.join(areasDirectory, file), "utf8"), file),
    ),
  );
  const slugs = new Set<string>();
  for (const area of areas) {
    if (slugs.has(area.slug)) throw new Error(`Duplicate area slug: ${area.slug}`);
    slugs.add(area.slug);
  }
  return areas.sort(
    (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title),
  );
});

export async function getAreaBySlug(slug: string) {
  return (await getAllAreas()).find((area) => area.slug === slug);
}

const OTHER_PLACES = [
  "heights",
  "montrose",
  "memorial",
  "oak forest",
  "katy",
  "sugar land",
];

export function postsForArea(areaName: string, posts: BlogPost[]) {
  const needle = areaName
    .toLowerCase()
    .replace(/,?\s*tx$/i, "")
    .trim();
  const textOf = (post: BlogPost) =>
    [post.title, post.description, post.category, post.slug, ...post.tags]
      .join(" ")
      .toLowerCase();
  const mentioned = posts.filter(
    (post) => needle.length > 2 && textOf(post).includes(needle),
  );
  const general = posts.filter(
    (post) => !OTHER_PLACES.some((place) => textOf(post).includes(place)),
  );
  const picked = [...mentioned];
  const add = (post: BlogPost) => {
    if (picked.length >= 3) return;
    if (!picked.some((item) => item.slug === post.slug)) picked.push(post);
  };
  for (const post of general) add(post);
  for (const post of posts) add(post);
  return picked.slice(0, 3);
}
