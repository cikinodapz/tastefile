export const LOCALES = ["en", "id"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_OPTIONS: readonly {
  code: Locale;
  shortLabel: string;
  label: string;
}[] = [
  { code: "id", shortLabel: "ID", label: "Bahasa Indonesia" },
  { code: "en", shortLabel: "ENG", label: "English" },
] as const;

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

export function switchLocalePath(
  pathname: string,
  targetLocale: Locale,
  search = ""
): string {
  const withoutLocale =
    pathname.replace(/^\/(?:id|en)(?=\/|$)/, "") || "/";
  const baseHref = localeHref(targetLocale, withoutLocale);
  const query = search.startsWith("?") ? search.slice(1) : search;
  return query ? `${baseHref}?${query}` : baseHref;
}
