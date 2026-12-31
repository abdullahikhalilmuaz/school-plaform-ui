import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const routes: Array<{
    path: string;
    priority: number;
    changeFrequency: "weekly" | "monthly";
  }> = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" },
    { path: "/admissions", priority: 0.9, changeFrequency: "monthly" },
    { path: "/academics", priority: 0.85, changeFrequency: "monthly" },
    { path: "/academics/nursery", priority: 0.8, changeFrequency: "monthly" },
    { path: "/academics/primary", priority: 0.8, changeFrequency: "monthly" },
    { path: "/academics/secondary", priority: 0.8, changeFrequency: "monthly" },
    { path: "/facilities", priority: 0.65, changeFrequency: "monthly" },
    { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
    { path: "/news", priority: 0.6, changeFrequency: "monthly" },
    { path: "/faqs", priority: 0.65, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
    { path: "/locations/daura", priority: 0.9, changeFrequency: "monthly" },
    { path: "/locations/zango", priority: 0.9, changeFrequency: "monthly" },
    { path: "/answers", priority: 0.8, changeFrequency: "monthly" },
    {
      path: "/answers/school-fees",
      priority: 0.85,
      changeFrequency: "monthly",
    },
    {
      path: "/answers/islamiya-programme-daura",
      priority: 0.75,
      changeFrequency: "monthly",
    },
    {
      path: "/answers/daura-class-pathway",
      priority: 0.75,
      changeFrequency: "monthly",
    },
  ];

  return routes.map((route) => ({
    url: route.path === "/" ? SITE_URL : `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
