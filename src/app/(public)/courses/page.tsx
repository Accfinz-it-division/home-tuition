"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookOpen, Search, GraduationCap, ArrowRight, Award, X, CheckCircle2, Lock } from "lucide-react";

type PublicCourse = {
  id: string;
  title: string;
  description: string;
  category: string;
  medium: string;
  monthlyFee: number;
  teacher: {
    id: string;
    name: string;
    qualifications: string | null;
    isVerified: boolean;
  };
  _count: {
    enrollments: number;
  };
};

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  nic: string | null;
  grade: string | null;
  parentNic: string | null;
};

type LinkedChild = {
  id: string;
  name: string;
  email: string;
  grade: string | null;
};

function CoursesCatalogContent() {
  const searchParams = useSearchParams();
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "ALL");
  const [medium, setMedium] = useState(searchParams.get("medium") || "ALL");

  // Logged-in user session for auto-filling existing profile details
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [linkedChildren, setLinkedChildren] = useState<LinkedChild[]>([]);

  // Filling details card state when "Enroll" is clicked on a selected course
  const [selectedCourse, setSelectedCourse] = useState<PublicCourse | null>(null);
  const [targetChildId, setTargetChildId] = useState("");
  const [billingMonth, setBillingMonth] = useState("2026-12");
  const [additionalNote, setAdditionalNote] = useState("");
  const [submittingEnroll, setSubmittingEnroll] = useState(false);
  const [enrollMessage, setEnrollMessage] = useState("");
  const [enrollError, setEnrollError] = useState("");

  useEffect(() => {
    const catParam = searchParams.get("category");
    const medParam = searchParams.get("medium");
    if (catParam) setCategory(catParam.toUpperCase());
    if (medParam) setMedium(medParam.toUpperCase());
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      setLoading(true);
      setErrorMsg("");
      try {
        const [coursesRes, sessionRes] = await Promise.all([
          fetch("/api/courses"),
          fetch("/api/auth/session"),
        ]);
        if (!coursesRes.ok) throw new Error("Could not load courses");
        const coursesData = await coursesRes.json();
        const sessionData = sessionRes.ok ? await sessionRes.json() : null;

        if (active) {
          setCourses(coursesData.courses || []);
          if (sessionData?.authenticated && sessionData.user) {
            setSessionUser(sessionData.user);
            const kids: LinkedChild[] = sessionData.children || [];
            setLinkedChildren(kids);
            if (kids.length > 0) setTargetChildId(kids[0].id);
          }
        }
      } catch {
        if (active) setErrorMsg("Unable to load courses from PostgreSQL right now.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  function openEnrollCard(course: PublicCourse) {
    setSelectedCourse(course);
    setEnrollError("");
    setEnrollMessage("");
    setAdditionalNote("");
  }

  async function handleConfirmEnrollment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCourse) return;
    setEnrollError("");
    setEnrollMessage("");

    if (!sessionUser) {
      setEnrollError("Please sign in first as a Student or Parent to submit enrollment.");
      return;
    }

    if (sessionUser.role === "PARENT" && !targetChildId) {
      setEnrollError("Please choose the linked child to enroll in this course.");
      return;
    }

    setSubmittingEnroll(true);
    try {
      const res = await fetch("/api/student/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourse.id,
          studentId: sessionUser.role === "PARENT" ? targetChildId : undefined,
          month: billingMonth,
          note: additionalNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEnrollError(data.error || "Could not submit enrollment request.");
        setSubmittingEnroll(false);
        return;
      }

      setSubmittingEnroll(false);
      setEnrollMessage(
        "Enrollment submitted (PENDING). Once Admin confirms, the course will appear on the dashboard."
      );
    } catch {
      setSubmittingEnroll(false);
      setEnrollError("Network error while submitting enrollment.");
    }
  }

  const filtered = courses.filter((c) => {
    const matchCat = category === "ALL" || c.category === category;
    const matchMed = medium === "ALL" || c.medium === medium;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.teacher.name.toLowerCase().includes(q);
    return matchCat && matchMed && matchQ;
  });

  const dashboardHref =
    sessionUser?.role === "PARENT"
      ? "/dashboard/parent"
      : sessionUser?.role === "STUDENT"
      ? "/dashboard/student"
      : "/login";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--accent-secondary)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight">HomeTuition.lk</p>
              <p className="text-[11px] font-bold text-[var(--text-muted)]">
                Sri Lanka Tuition Catalog
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 text-xs font-extrabold">
            {sessionUser ? (
              <Link
                href={dashboardHref}
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-[var(--accent-contrast)]"
              >
                Back to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2 hover:border-[var(--accent-primary)]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-[var(--accent-contrast)]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              Live PostgreSQL Course Catalog
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Explore Sri Lankan Tuition Classes
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Select a course and click Enroll. Your existing account details auto-fill—add only new enrollment details for Admin confirmation.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4 text-right">
            <p className="text-xs font-bold text-[var(--text-muted)]">Available Courses</p>
            <p className="text-3xl font-black text-[var(--accent-primary)]">{filtered.length}</p>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 md:grid-cols-4">
          <div className="md:col-span-2 relative">
            <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject, syllabus, or teacher..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-3.5 py-2 text-xs font-medium"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-extrabold"
          >
            <option value="ALL">All Categories</option>
            <option value="PRIMARY">PRIMARY</option>
            <option value="SECONDARY">SECONDARY</option>
            <option value="OL">OL</option>
            <option value="AL">AL</option>
            <option value="GOVERNMENT">GOVERNMENT</option>
            <option value="LANGUAGES">LANGUAGES</option>
            <option value="SKILLS">SKILLS</option>
          </select>

          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-extrabold"
          >
            <option value="ALL">All Mediums</option>
            <option value="ENGLISH">ENGLISH</option>
            <option value="SINHALA">SINHALA</option>
            <option value="TAMIL">TAMIL</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center text-sm font-bold">
            Loading courses from database...
          </div>
        ) : errorMsg ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center text-sm font-bold text-[var(--accent-secondary)]">
            {errorMsg}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center space-y-2">
            <p className="text-base font-extrabold">No matching courses found</p>
            <p className="text-xs text-[var(--text-muted)]">
              Try clearing search or changing category / medium filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <div
                key={course.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between space-y-4 shadow-sm hover:border-[var(--accent-primary)] transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                    <span className="rounded-lg bg-[var(--accent-primary)]/15 px-2.5 py-1 text-[var(--accent-primary)]">
                      {course.category} · {course.medium}
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {course._count.enrollments} enrolled
                    </span>
                  </div>

                  <Link href={`/courses/${course.id}`} className="block hover:text-[var(--accent-primary)] transition">
                    <h2 className="text-base font-black leading-snug">{course.title}</h2>
                  </Link>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                    {course.description}
                  </p>

                  <div className="pt-1 text-xs space-y-0.5">
                    <p className="font-bold inline-flex items-center gap-1.5">
                      <Award className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                      <span>{course.teacher.name}</span>
                    </p>
                    {course.teacher.qualifications && (
                      <p className="text-[11px] text-[var(--text-muted)] line-clamp-1">
                        {course.teacher.qualifications}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Monthly Fee
                    </p>
                    <p className="text-base font-black text-[var(--accent-primary)]">
                      LKR {course.monthlyFee.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEnrollCard(course)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-contrast)] hover:opacity-95 transition"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Enroll</span>
                    </button>
                    <Link
                      href={`/courses/${course.id}`}
                      aria-label={`View ${course.title} details`}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-2 hover:border-[var(--accent-primary)]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* FILLING DETAILS CARD — AUTO-FILLS EXISTING ACCOUNT DETAILS, NO NEW PASSWORD */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enroll-filling-card-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                  Enrollment Filling Details
                </p>
                <h2 id="enroll-filling-card-title" className="text-sm font-black truncate">
                  {selectedCourse.title}
                </h2>
                <p className="text-[11px] font-bold text-[var(--text-muted)]">
                  LKR {selectedCourse.monthlyFee.toLocaleString()}/mo · {selectedCourse.medium}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close enrollment card"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {enrollMessage ? (
              <div className="p-5 text-center space-y-3.5">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-xs sm:text-sm font-bold leading-relaxed">{enrollMessage}</p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(null)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2 text-xs font-extrabold"
                  >
                    Stay on Courses
                  </button>
                  {sessionUser && (
                    <Link
                      href={dashboardHref}
                      className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)]"
                    >
                      Go to Dashboard
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmEnrollment} className="p-4 space-y-3">
                {enrollError && (
                  <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] font-bold text-red-500">
                    {enrollError}
                  </div>
                )}

                {!sessionUser ? (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/70 p-3.5 text-xs space-y-2.5">
                    <p className="font-bold text-[var(--text-muted)]">
                      Sign in first so your existing account details auto-fill here.
                    </p>
                    <Link
                      href="/login"
                      className="inline-flex rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)]"
                    >
                      Sign In Now
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* AUTO-FILLED EXISTING ACCOUNT DETAILS (READ-ONLY + EXISTING PASSWORD MASK ONLY) */}
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 p-3 space-y-2 text-xs">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
                        Auto-filled Existing Account Details
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-[var(--text-muted)] block">Full Name</span>
                          <span className="font-extrabold truncate block">{sessionUser.name}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[var(--text-muted)] block">Role</span>
                          <span className="font-extrabold block">{sessionUser.role}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-[var(--text-muted)] block">Email</span>
                          <span className="font-bold truncate block">{sessionUser.email}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[var(--text-muted)] block">Existing Password</span>
                          <span className="font-bold inline-flex items-center gap-1 text-[var(--text-muted)]">
                            <Lock className="h-3 w-3" /> •••••••• (Unchanged)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* NEW ENROLLMENT DETAILS ONLY */}
                    {sessionUser.role === "PARENT" && (
                      <div>
                        <label className="block text-[11px] font-extrabold text-[var(--text-muted)] mb-1">
                          Select Child to Enroll (New Detail)
                        </label>
                        <select
                          value={targetChildId}
                          onChange={(e) => setTargetChildId(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                        >
                          {linkedChildren.map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              {ch.name} ({ch.grade || "Student"})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-extrabold text-[var(--text-muted)] mb-1">
                        Starting Month (New Detail)
                      </label>
                      <input
                        type="month"
                        value={billingMonth}
                        onChange={(e) => setBillingMonth(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold text-[var(--text-muted)] mb-1">
                        Additional Note / Batch Preference (Optional)
                      </label>
                      <input
                        type="text"
                        value={additionalNote}
                        onChange={(e) => setAdditionalNote(e.target.value)}
                        placeholder="e.g. Evening batch or exam target"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(null)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  {sessionUser && (
                    <button
                      type="submit"
                      disabled={submittingEnroll}
                      className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
                    >
                      {submittingEnroll ? "Submitting..." : "Submit for Admin Approval"}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading catalog...</div>}>
      <CoursesCatalogContent />
    </Suspense>
  );
}