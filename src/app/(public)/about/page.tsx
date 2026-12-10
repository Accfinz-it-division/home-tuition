import Link from "next/link";
import { ShieldCheck, Award, Users, HeartHandshake } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] px-6 py-16">
      <div className="mx-auto max-w-5xl space-y-12">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] px-4 py-1 text-sm font-semibold text-[var(--accent-primary)]">
            <ShieldCheck className="h-4 w-4" /> About Home Tuition Sri Lanka
          </span>
          <h1 className="text-4xl font-extrabold sm:text-5xl">
            Safe, Structured Online Education Across Sri Lanka
          </h1>
          <p className="text-lg text-[var(--text-muted)] leading-relaxed">
            Home Tuition connects Sri Lankan students from Grade 1 to A/L, Government Exam candidates, and skill learners with NIC-verified educators in Sinhala, Tamil, and English mediums.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
            <Award className="h-7 w-7 text-[var(--accent-primary)]" />
            <h2 className="text-xl font-bold">Verified Educators</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Every teacher undergoes manual Admin verification of their National Identity Card and academic qualifications before hosting classes.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
            <HeartHandshake className="h-7 w-7 text-[var(--accent-primary)]" />
            <h2 className="text-xl font-bold">Under-18 Child Protection</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Students under 18 must provide a registered Parent or Guardian NIC so parents have full visibility into attendance, marks, and class schedules.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
            <Users className="h-7 w-7 text-[var(--accent-primary)]" />
            <h2 className="text-xl font-bold">Trilingual Access</h2>
            <p className="text-sm text-[var(--text-muted)]">
              Island-wide access to quality live Zoom classes, downloadable notes, and monthly assessments in Sinhala, Tamil, and English.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold">Ready to start learning or teaching?</h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">Join thousands of Sri Lankan students and verified teachers today.</p>
          </div>
          <Link href="/register" className="rounded-xl bg-[var(--accent-primary)] px-6 py-3 font-bold text-[var(--accent-contrast)]">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}