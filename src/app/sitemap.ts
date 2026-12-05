import type { MetadataRoute } from "next";
import { listJobs } from "@/lib/db";

export const dynamic = "force-dynamic";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const { jobs } = listJobs({ q: "", sort: "newest" });

  return [
    {
      url: base,
      changeFrequency: "daily",
      priority: 1,
    },
    ...jobs.map((job) => ({
      url: `${base}/vaga/${job.slug}`,
      lastModified: new Date(`${job.postedAt}T00:00:00Z`),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}