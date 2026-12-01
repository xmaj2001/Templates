import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { buildLocalePath, getSiteUrl } from "@/lib/seo";

const staticRoutes = [""] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return staticRoutes.flatMap((route) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [
        locale,
        `${siteUrl}${buildLocalePath(locale, route)}`,
      ]),
    );

    return locales.map((locale) => ({
      url: `${siteUrl}${buildLocalePath(locale, route)}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
      alternates: {
        languages,
      },
    }));
  });
}
