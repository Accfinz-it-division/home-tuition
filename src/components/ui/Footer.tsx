import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)] px-6 py-12">
      <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-extrabold text-lg">
            <GraduationCap className="h-6 w-6 text-[var(--accent-primary)]" />
            <span>Home<span className="text-[var(--accent-primary)]">Tuition</span></span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Sri Lanka&apos;s verified online tuition platform for Grade 1–13, Government Exams, Languages &amp; Skills.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-bold text-[var(--accent-primary)]">Pages</p>
          <ul className="space-y-1.5 text-[var(--text-muted)]">
            <li><Link href="/" className="hover:text-[var(--text-main)]">Home</Link></li>
            <li><Link href="/about" className="hover:text-[var(--text-main)]">About Us</Link></li>
            <li><Link href="/courses" className="hover:text-[var(--text-main)]">Courses</Link></li>
            <li><Link href="/teachers" className="hover:text-[var(--text-main)]">Teachers</Link></li>
          </ul>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-bold text-[var(--accent-primary)]">Support</p>
          <ul className="space-y-1.5 text-[var(--text-muted)]">
            <li><Link href="/faq" className="hover:text-[var(--text-main)]">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-[var(--text-main)]">Contact Us</Link></li>
            <li><Link href="/login" className="hover:text-[var(--text-main)]">Student / Parent Login</Link></li>
            <li><Link href="/register" className="hover:text-[var(--text-main)]">Register Free</Link></li>
          </ul>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-bold text-[var(--accent-primary)]">Colombo Support</p>
          <p className="text-[var(--text-muted)]">support@hometuition.lk</p>
          <p className="text-[var(--text-muted)]">+94 11 234 5678</p>
          <p className="text-xs text-[var(--text-muted)] pt-2">© 2026 Home Tuition Sri Lanka.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;