import type { MetadataRoute } from "next";
import { getAllDesigns } from "@/lib/registry";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://tastefile.cikinodapz.dev"
).replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const designs = getAllDesigns();

  const staticRoutes: Array<{
    enPath: string;
    idPath: string;
    changeFrequency: "weekly" | "monthly";
    priority: number;
  }> = [
    { enPath: "/", idPath: "/id", changeFrequency: "weekly", priority: 1.0 },
    {
      enPath: "/templates",
      idPath: "/id/templates",
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      enPath: "/license",
      idPath: "/id/license",
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const route of staticRoutes) {
    const enUrl = `${SITE_URL}${route.enPath}`;
    const idUrl = `${SITE_URL}${route.idPath}`;
    const alternates = {
      languages: {
        en: enUrl,
        id: idUrl,
      },
    };

    entries.push({
      url: enUrl,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates,
    });
    entries.push({
      url: idUrl,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates,
    });
  }

  for (const design of designs) {
    const enUrl = `${SITE_URL}/templates/${design.meta.slug}`;
    const idUrl = `${SITE_URL}/id/templates/${design.meta.slug}`;
    const lastModified = new Date(design.meta.publishedAt);
    const alternates = {
      languages: {
        en: enUrl,
        id: idUrl,
      },
    };

    entries.push({
      url: enUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates,
    });
    entries.push({
      url: idUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates,
    });
  }

  return entries;
}
