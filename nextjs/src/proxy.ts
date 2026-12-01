import { type NextRequest, NextResponse } from "next/server";
import {
  defaultLocale,
  isValidLocale,
  type Locale,
  locales,
} from "./i18n/config";

function getPreferredLocale(request: NextRequest): Locale {
  const acceptLanguage = request.headers.get("accept-language");
  if (!acceptLanguage) {
    return defaultLocale;
  }

  const candidates = acceptLanguage
    .split(",")
    .map((entry) => {
      const [rawTag, rawQuality] = entry.trim().split(";q=");
      const quality = rawQuality ? Number.parseFloat(rawQuality) : 1;
      return {
        tag: rawTag.toLowerCase(),
        quality: Number.isNaN(quality) ? 0 : quality,
      };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of candidates) {
    if (isValidLocale(tag)) {
      return tag;
    }
    const baseLanguage = tag.split("-")[0];
    if (isValidLocale(baseLanguage)) {
      return baseLanguage;
    }
  }

  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathnameHasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (pathnameHasLocale) {
    return NextResponse.next();
  }

  const locale = getPreferredLocale(request);
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname =
    pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;

  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|sw.js|offline.html|.*\\..*).*)",
  ],
};
