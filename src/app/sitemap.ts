import type { MetadataRoute } from "next";
import { getAllConcepts, getNiches } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dash-learn.vercel.app";
  const niches = getNiches();
  const concepts = getAllConcepts();

  const entries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/map`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/search`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];

  for (const niche of niches) {
    entries.push({
      url: `${baseUrl}${niche.href}`,
      changeFrequency: "weekly",
      priority: 0.9,
    });
    for (const domain of niche.domains) {
      entries.push({
        url: `${baseUrl}${domain.href}`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  for (const concept of concepts) {
    entries.push({
      url: `${baseUrl}${concept.href}`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
