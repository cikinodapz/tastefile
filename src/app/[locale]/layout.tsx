import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archivo, DM_Sans, Fraunces, IBM_Plex_Mono } from "next/font/google";
import "@/app/globals.css";
import { isValidLocale, LOCALES, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getAllDesigns } from "@/lib/registry";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://tastefile.cikinodapz.dev"
).replace(/\/+$/, "");

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);
  const allDesigns = getAllDesigns();
  const designs = allDesigns.map((d) => d.meta);
  const footerDesigns = allDesigns.map((d) => ({
    slug: d.meta.slug,
    title: d.meta.title,
    featured: d.meta.featured,
    accent: d.tokens.colors.accent,
  }));

  return (
    <html
      lang={typedLocale}
      data-theme="dark"
      suppressHydrationWarning
      className={`${archivo.variable} ${dmSans.variable} ${fraunces.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('tf_theme');document.documentElement.dataset.theme=(t==='light'||t==='dark')?t:'dark';}catch(e){document.documentElement.dataset.theme='dark';}})();`,
          }}
        />
      </head>
      <body className="relative flex min-h-dvh flex-col bg-[var(--bg)] pb-24 text-[var(--ink)] md:pb-0">
        {/* Fixed misty deep slate-teal atmospheric layers */}
        <div aria-hidden="true" className="mist-backdrop" />
        <div aria-hidden="true" className="mist-grain" />

        <ThemeProvider>
          <Navbar locale={typedLocale} dict={dict} designs={designs} />
          <main className="relative z-10 flex-1">{children}</main>
          <Footer locale={typedLocale} dict={dict} designs={footerDesigns} />
        </ThemeProvider>
      </body>
    </html>
  );
}
