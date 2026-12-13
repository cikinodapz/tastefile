"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  bookmarks: string[];
  toggleBookmark: (slug: string) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  bookmarks: [],
  toggleBookmark: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("tf_theme");
      const resolvedTheme: Theme =
        savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
      setTheme(resolvedTheme);
      document.documentElement.dataset.theme = resolvedTheme;

      const savedBookmarks = localStorage.getItem("tf_bookmarks");
      if (savedBookmarks) {
        const parsed = JSON.parse(savedBookmarks);
        if (Array.isArray(parsed)) setBookmarks(parsed);
      }
    } catch {
      document.documentElement.dataset.theme = "dark";
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("tf_theme", next);
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const toggleBookmark = (slug: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((item) => item !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem("tf_bookmarks", JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, bookmarks, toggleBookmark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTastefileUi() {
  return useContext(ThemeContext);
}
