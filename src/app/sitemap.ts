import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const publicRoutes = ["", "/mentors", "/questions", "/topics", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((path) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
