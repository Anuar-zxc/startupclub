export type BlogPostMeta = {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  tag?: string;
  excerpt: string;
};

export function formatPostDate(date: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date)).replace(/\sг\.$/, "");
}
