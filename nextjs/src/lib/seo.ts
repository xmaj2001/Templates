import type { Metadata } from "next";
import { env } from "@/env";
import { defaultLocale, type Locale, locales } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  pt: "pt_PT",
  en: "en_US",
};

export function getSiteUrl(): string {
  return env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
}

function normalizePath(pathname = ""): string {
  if (!pathname || pathname === "/") {
    return "";
  }
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

export function buildLocalePath(lang: Locale, pathname = ""): string {
  return `/${lang}${normalizePath(pathname)}`;
}

export function buildAlternates(
  lang: Locale,
  pathname = "",
): NonNullable<Metadata["alternates"]> {
  const normalized = normalizePath(pathname);
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, `/${locale}${normalized}`]),
  );

  return {
    canonical: `/${lang}${normalized}`,
    languages: {
      ...languages,
      "x-default": `/${defaultLocale}${normalized}`,
    },
  };
}

interface CreatePageMetadataOptions {
  lang: Locale;
  title: string;
  description: string;
  siteName: string;
  pathname?: string;
  noIndex?: boolean;
  images?: NonNullable<Metadata["openGraph"]>["images"];
}

export function createPageMetadata({
  lang,
  title,
  description,
  siteName,
  pathname = "",
  noIndex = false,
  images,
}: CreatePageMetadataOptions): Metadata {
  const alternates = buildAlternates(lang, pathname);
  const url = buildLocalePath(lang, pathname);

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "website",
      locale: OPEN_GRAPH_LOCALES[lang],
      alternateLocale: locales
        .filter((locale) => locale !== lang)
        .map((locale) => OPEN_GRAPH_LOCALES[locale]),
      siteName,
      title,
      description,
      url,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export function createRootMetadata(lang: Locale, dict: Dictionary): Metadata {
  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: dict.metadata.siteName,
    title: {
      default: dict.metadata.defaultTitle,
      template: dict.metadata.titleTemplate,
    },
    description: dict.metadata.defaultDescription,
    manifest: "/manifest.webmanifest",
    icons: {
      icon: "/icon-192x192.png",
      apple: "/apple-touch-icon.png",
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: dict.metadata.siteName,
    },
    alternates: buildAlternates(lang),
    openGraph: {
      type: "website",
      locale: OPEN_GRAPH_LOCALES[lang],
      alternateLocale: locales
        .filter((locale) => locale !== lang)
        .map((locale) => OPEN_GRAPH_LOCALES[locale]),
      siteName: dict.metadata.siteName,
      title: dict.metadata.defaultTitle,
      description: dict.metadata.defaultDescription,
      url: buildLocalePath(lang),
    },
    twitter: {
      card: "summary_large_image",
      title: dict.metadata.defaultTitle,
      description: dict.metadata.defaultDescription,
    },
  };
}
