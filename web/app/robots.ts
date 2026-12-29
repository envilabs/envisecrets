import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Pages that only mean something to the person who was sent there.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/auth/", "/invite/", "/portal/", "/device"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
