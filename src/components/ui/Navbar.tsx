"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { GraduationCap, Sun, Moon, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/teachers", label: "Teachers" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [dark, setDark] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ht_theme");
    const isDark = saved ? saved === "dark" : true;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.classList.toggle("light", !isDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem("ht_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.classList.toggle("light", !next);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5 font-extrabold text-xl">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span>Home<span className="text-[var(--accent-primary)]">Tuition</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5 text-[var(--text-main)] hover:border-[var(--accent-primary)] transition"
          >
            {dark ? <Sun className="h-4 w-4 text-[var(--accent-primary)]" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href="/login" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-sm font-semibold hover:border-[var(--accent-primary)] transition">
            Login
          </Link>
          <Link href="/register" className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-[var(--accent-contrast)] hover:opacity-90 transition">
            Register
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button onClick={toggleTheme} aria-label="Toggle theme" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2">
            {dark ? <Sun className="h-4 w-4 text-[var(--accent-primary)]" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-4 space-y-3 md:hidden">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="block py-1.5 text-sm font-semibold">
              {item.label}
            </Link>
          ))}
          <div className="flex gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-[var(--border-subtle)] py-2 text-center text-sm font-semibold">
              Login
            </Link>
            <Link href="/register" onClick={() => setOpen(false)} className="flex-1 rounded-xl bg-[var(--accent-primary)] py-2 text-center text-sm font-bold text-[var(--accent-contrast)]">
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;