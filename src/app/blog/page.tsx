import { BlogIndex } from "@/components/site/blog-index";
import { getAllBlogPosts } from "@/lib/blog/posts";

export default function BlogPage() {
  return <BlogIndex posts={getAllBlogPosts()} />;
}
