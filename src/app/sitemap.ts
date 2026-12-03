import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://suri-vip.com",
      lastModified: "2026-12-03",
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
