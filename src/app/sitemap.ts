import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const publicRoutes = ["", "/topics", "/mentors", "/questions", "/about", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((path) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
