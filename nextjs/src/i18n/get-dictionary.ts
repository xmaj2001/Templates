import "server-only";
import { cache } from "react";
import { defaultLocale, isValidLocale, type Locale } from "./config";

const dictionaries = {
  pt: () => import("./dictionaries/pt.json").then((module) => module.default),
  en: () => import("./dictionaries/en.json").then((module) => module.default),
};

export type Dictionary = Awaited<ReturnType<(typeof dictionaries)[Locale]>>;

export const getDictionary = cache(
  async (locale: string): Promise<Dictionary> => {
    const resolvedLocale = isValidLocale(locale) ? locale : defaultLocale;
    return dictionaries[resolvedLocale]();
  },
);
