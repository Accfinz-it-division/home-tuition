"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle Theme"
      className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-black/10 dark:border-white/10 hover:opacity-80 transition"
    >
      {theme === "dark" ? (
        <Sun className="w-5 h-5 text-[#C6DE41]" />
      ) : (
        <Moon className="w-5 h-5 text-[#071C21]" />
      )}
    </button>
  );
}