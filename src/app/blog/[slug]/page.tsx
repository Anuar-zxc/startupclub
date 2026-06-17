import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/site/blog-post-view";
import { getAllBlogPosts, getBlogPost } from "@/lib/blog/posts";

type BlogPostPageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: BlogPostPageProps): Metadata {
  const post = getBlogPost(params.slug);
  if (!post) return {};

  const url = `https://myfirststartup.vercel.app/blog/${post.meta.slug}`;

  return {
    title: post.meta.title,
    description: post.meta.excerpt,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.meta.title,
      description: post.meta.excerpt,
      type: "article",
      url,
      publishedTime: post.meta.date,
    },
  };
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const post = getBlogPost(params.slug);
  if (!post) notFound();

  return <BlogPostView post={post.meta} content={post.content} />;
}
