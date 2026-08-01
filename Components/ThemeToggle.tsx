"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <div className="w-14 h-8 rounded-pill bg-salio-pinklight" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle dark mode"
      className="relative w-14 h-8 rounded-pill bg-salio-pinklight dark:bg-card border border-border-soft transition-colors"
    >
      <span
        className={`absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-salio-maroon text-white shadow-md transition-transform duration-200 dark:bg-salio-pink ${
          isDark ? "translate-x-6" : "translate-x-0"
        }`}
      >
        {isDark ? (
          <Moon size={14} strokeWidth={2.5} />
        ) : (
          <Sun size={14} strokeWidth={2.5} />
        )}
      </span>
    </button>
  );
}
