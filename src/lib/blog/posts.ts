import fs from "fs";
import path from "path";
import type { BlogPostMeta } from "@/lib/blog/types";

export type BlogPost = {
  meta: BlogPostMeta;
  content: string;
};

const blogDirectory = path.join(process.cwd(), "src/content/blog");

function stripQuotes(value: string) {
  return value.replace(/^["']|["']$/g, "").trim();
}

function parseFrontmatter(source: string) {
  if (!source.startsWith("---")) {
    return { fields: {}, content: source } satisfies { fields: Record<string, string>; content: string };
  }

  const endIndex = source.indexOf("\n---", 3);
  if (endIndex === -1) {
    return { fields: {}, content: source } satisfies { fields: Record<string, string>; content: string };
  }

  const frontmatter = source.slice(3, endIndex).trim();
  const content = source.slice(endIndex + 4).trim();
  const fields = frontmatter.split("\n").reduce<Record<string, string>>((acc, line) => {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) return acc;
    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    if (key.length > 0) acc[key] = stripQuotes(value);
    return acc;
  }, {});

  return { fields, content };
}

function toPost(slug: string, source: string): BlogPost {
  const { fields, content } = parseFrontmatter(source);

  return {
    meta: {
      slug,
      title: fields.title ?? slug,
      date: fields.date ?? "2025-06-10",
      readTime: fields.readTime ?? "4 мин",
      tag: fields.tag,
      excerpt: fields.excerpt ?? "Короткая заметка SDU Startup Club о проверке идей, рынке и первых шагах студенческого стартапа.",
    },
    content,
  };
}

export function getAllBlogPosts(): BlogPostMeta[] {
  if (!fs.existsSync(blogDirectory)) return [];

  return fs
    .readdirSync(blogDirectory)
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map((fileName) => {
      const slug = fileName.replace(/\.mdx$/, "");
      const source = fs.readFileSync(path.join(blogDirectory, fileName), "utf8");
      return toPost(slug, source).meta;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getBlogPost(slug: string): BlogPost | null {
  const filePath = path.join(blogDirectory, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  return toPost(slug, fs.readFileSync(filePath, "utf8"));
}
