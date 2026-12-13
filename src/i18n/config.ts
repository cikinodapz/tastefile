export const LOCALES = ["en", "id"] as const;
export type Locale = (typeof LOCALES)[number];

export function isValidLocale(value: string): value is Locale {
  return value === "en" || value === "id";
}

export function localeHref(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") {
    return normalized;
  }
  if (normalized === "/") {
    return "/id";
  }
  return `/id${normalized}`;
}
