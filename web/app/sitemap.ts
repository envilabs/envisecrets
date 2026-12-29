import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/blog";
import { docsNav } from "@/lib/docs-nav";
import { PRODUCTS } from "@/lib/products";
import { DOCS_URL, SITE_URL } from "@/lib/site";

const PAGES = ["/", "/pricing", "/security", "/download", "/blog", "/changelog", "/support", "/privacy", "/terms", "/eula"];

/** The public pages, for search engines. The docs have their own address but share this one list. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...[...PAGES, ...PRODUCTS.map((p) => p.href)].map((path) => ({ url: SITE_URL + (path === "/" ? "" : path) })),
    ...POSTS.map((post) => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.date })),
    ...docsNav.flatMap((group) => group.pages).map((page) => ({ url: DOCS_URL + (page.slug === "/" ? "" : page.slug) })),
  ];
}
