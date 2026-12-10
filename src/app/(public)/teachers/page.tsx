import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, Award, BookOpen, ArrowRight } from "lucide-react";

async function TeachersListContent() {
  let teachers: Array<{
    id: string;
    name: string;
    qualifications: string | null;
    bio: string | null;
    isVerified: boolean;
    coursesTaught: Array<{ id: string; title: string; category: string; medium: string; monthlyFee: number }>;
  }> = [];

  try {
    teachers = await prisma.user.findMany({
      where: {
        role: "TEACHER",
        isActive: true,
      },
      orderBy: [{ isVerified: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        qualifications: true,
        bio: true,
        isVerified: true,
        coursesTaught: {
          select: {
            id: true,
            title: true,
            category: true,
            medium: true,
            monthlyFee: true,
          },
        },
      },
    });
  } catch {
    teachers = [];
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] px-6 py-14">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
              <ShieldCheck className="h-4 w-4" /> Educator Directory
            </span>
            <h1 className="text-3xl sm:text-5xl font-black">Verified Tuition Teachers</h1>
            <p className="text-sm sm:text-base text-[var(--text-muted)]">
              Experienced educators across Sinhala, Tamil, and English mediums.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-extrabold text-[var(--accent-contrast)]"
          >
            <span>Apply as a Teacher</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {teachers.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center space-y-2">
            <h2 className="text-xl font-extrabold">Teacher Profiles Coming Soon</h2>
            <p className="text-sm text-[var(--text-muted)]">Educators are onboarding and completing NIC verification.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((t) => (
              <div
                key={t.id}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-extrabold">{t.name}</h2>
                    {t.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-extrabold text-[var(--accent-primary)]">
                        <ShieldCheck className="h-3.5 w-3.5" /> NIC Verified
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs font-bold text-[var(--text-muted)]">
                        Pending Review
                      </span>
                    )}
                  </div>

                  {t.qualifications && (
                    <p className="text-xs font-bold text-[var(--accent-secondary)] flex items-center gap-1.5">
                      <Award className="h-4 w-4 shrink-0" />
                      <span>{t.qualifications}</span>
                    </p>
                  )}

                  {t.bio && <p className="text-sm text-[var(--text-muted)] leading-relaxed">{t.bio}</p>}

                  {t.coursesTaught.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" /> Classes ({t.coursesTaught.length})
                      </p>
                      {t.coursesTaught.slice(0, 3).map((c) => (
                        <div key={c.id} className="rounded-xl bg-[var(--bg-main)]/60 px-3 py-2 text-xs flex justify-between">
                          <span className="font-semibold">{c.title}</span>
                          <span className="text-[var(--accent-primary)] font-bold">LKR {c.monthlyFee}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/courses"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] py-2.5 text-xs font-extrabold hover:border-[var(--accent-primary)] transition"
                >
                  <span>View Courses</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TeachersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] p-10">
          Loading teachers...
        </div>
      }
    >
      <TeachersListContent />
    </Suspense>
  );
}
