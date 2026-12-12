import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Rules match by prefix: a bare "/mentor" would also block the public /mentors page.
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/mentor$", "/mentor/", "/admin"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
