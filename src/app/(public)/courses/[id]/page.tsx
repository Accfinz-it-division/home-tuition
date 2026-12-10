"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Globe,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

type CourseDetail = {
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
    bio: string | null;
    isVerified: boolean;
  };
  _count: {
    enrollments: number;
  };
};

type EnrollResult = {
  success: boolean;
  message: string;
  studentEmail: string;
  generatedPassword?: string;
  deliveryChannel: string;
  enrollmentStatus: string;
};

function CourseDetailContent() {
  const params = useParams<{ id: string }>();
  const courseId = params?.id;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [showEnrollCard, setShowEnrollCard] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [grade, setGrade] = useState("");
  const [parentNic, setParentNic] = useState("");
  const [deliveryPreference, setDeliveryPreference] = useState<"BOTH" | "EMAIL" | "SMS">("BOTH");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [enrollResult, setEnrollResult] = useState<EnrollResult | null>(null);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    async function loadCourse() {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await fetch("/api/courses");
        if (!res.ok) throw new Error("Failed to load course");
        const data = await res.json();
        const found = (data.courses || []).find((item: CourseDetail) => item.id === courseId);
        if (!found) {
          if (active) setErrorMsg("Course not found.");
        } else if (active) {
          setCourse(found);
        }
      } catch {
        if (active) setErrorMsg("Unable to load course details from database.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCourse();
    return () => {
      active = false;
    };
  }, [courseId]);

  async function handleConfirmEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    setSubmitting(true);
    setFormError("");

    try {
      const res = await fetch("/api/public/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          name: studentName,
          email: studentEmail,
          phone,
          dob,
          grade,
          parentNic,
          deliveryPreference,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not submit enrollment request.");
      } else {
        setEnrollResult(data);
      }
    } catch {
      setFormError("Network error while sending enrollment request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--accent-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Courses</span>
          </Link>

          <Link
            href="/login"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2 text-xs font-extrabold hover:border-[var(--accent-primary)]"
          >
            Student Login
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {loading ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center text-sm font-bold">
            Loading course details...
          </div>
        ) : errorMsg || !course ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center space-y-4">
            <p className="text-base font-extrabold text-[var(--accent-secondary)]">
              {errorMsg || "Course not found"}
            </p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              Return to Course Catalog
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-5 shadow-sm">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span className="rounded-xl bg-[var(--accent-primary)]/15 px-3 py-1 text-[var(--accent-primary)]">
                    {course.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-elevated)] px-3 py-1 text-[var(--text-muted)]">
                    <Globe className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                    {course.medium} Medium
                  </span>
                  <span className="rounded-xl bg-[var(--bg-elevated)] px-3 py-1 text-[var(--text-muted)]">
                    {course._count.enrollments} Active Students
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                  {course.title}
                </h1>

                <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  {course.description}
                </p>

                <div className="grid gap-3 sm:grid-cols-3 pt-2">
                  <div className="rounded-2xl bg-[var(--bg-elevated)]/70 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                      Monthly Fee
                    </p>
                    <p className="text-lg font-black text-[var(--accent-primary)]">
                      LKR {course.monthlyFee.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--bg-elevated)]/70 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                      Approval Flow
                    </p>
                    <p className="text-sm font-extrabold">Admin Verified</p>
                  </div>
                  <div className="rounded-2xl bg-[var(--bg-elevated)]/70 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                      Student Access
                    </p>
                    <p className="text-sm font-extrabold">Email &amp; SMS Login</p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                    Course Instructor
                  </span>
                  {course.teacher.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/15 px-3 py-1 text-xs font-extrabold text-[var(--accent-primary)]">
                      <ShieldCheck className="h-3.5 w-3.5" /> NIC &amp; Degree Verified
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                    <Award className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-black">{course.teacher.name}</h2>
                    {course.teacher.qualifications && (
                      <p className="text-xs font-bold text-[var(--accent-primary)]">
                        {course.teacher.qualifications}
                      </p>
                    )}
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed pt-1">
                      {course.teacher.bio ||
                        "Experienced Sri Lankan educator delivering structured syllabus lessons and exam practice."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              {!showEnrollCard && !enrollResult ? (
                <div
                  style={{ boxShadow: "var(--shadow-glow)" }}
                  className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 space-y-5"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                      <Sparkles className="h-3.5 w-3.5" /> Ready to Join?
                    </span>
                    <h2 className="text-2xl font-black">Enroll in This Class</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Click Enroll below to fill your student details. Your request goes to Admin, and your login password is sent via Email &amp; SMS.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[var(--bg-elevated)]/80 p-4 flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)]">Monthly Tuition Fee</span>
                    <span className="text-xl font-black text-[var(--accent-primary)]">
                      LKR {course.monthlyFee.toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowEnrollCard(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-4 text-sm font-black text-[var(--accent-contrast)] shadow-lg hover:opacity-95 transition cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Enroll Now</span>
                  </button>
                </div>
              ) : enrollResult ? (
                <div className="rounded-3xl border-2 border-[var(--accent-primary)] bg-[var(--bg-card)] p-7 space-y-5 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold uppercase text-[var(--accent-secondary)]">
                        Request Sent to Admin
                      </p>
                      <h2 className="text-xl font-black">Enrollment Submitted!</h2>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {enrollResult.message}
                  </p>

                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 p-4 space-y-2 text-xs">
                    <p className="font-extrabold text-[var(--text-main)]">
                      Student Portal Login Credentials ({enrollResult.deliveryChannel})
                    </p>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Login Email:</span>
                      <span className="font-bold">{enrollResult.studentEmail}</span>
                    </div>
                    {enrollResult.generatedPassword && (
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Password:</span>
                        <span className="font-mono font-black text-[var(--accent-primary)]">
                          {enrollResult.generatedPassword}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Admin Approval:</span>
                      <span className="font-extrabold text-[var(--accent-secondary)]">
                        {enrollResult.enrollmentStatus}
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/login"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-5 py-3.5 text-xs font-black text-[var(--accent-contrast)]"
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>Go to Student Login</span>
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={handleConfirmEnroll}
                  className="rounded-3xl border-2 border-[var(--accent-primary)]/50 bg-[var(--bg-card)] p-6 sm:p-7 space-y-4 shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase text-[var(--accent-secondary)]">
                        Step 2 · Student Details
                      </p>
                      <h2 className="text-lg font-black">Complete Enrollment Card</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowEnrollCard(false)}
                      className="text-xs font-bold text-[var(--text-muted)] hover:underline"
                    >
                      Cancel
                    </button>
                  </div>

                  {formError && (
                    <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-bold text-red-500">
                      {formError}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-bold">Student Full Name *</label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Kavindi Perera"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-medium"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        placeholder="student@email.com"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-[var(--accent-secondary)]" /> Mobile (SMS) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0771234567"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold">Grade / Level</label>
                      <input
                        type="text"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        placeholder="e.g., Grade 11 / A/L"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold">
                      Parent/Guardian NIC (Required if under 18)
                    </label>
                    <input
                      type="text"
                      value={parentNic}
                      onChange={(e) => setParentNic(e.target.value)}
                      placeholder="e.g., 198245601234"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold">Send Login Password Via</label>
                    <select
                      value={deliveryPreference}
                      onChange={(e) => setDeliveryPreference(e.target.value as "BOTH" | "EMAIL" | "SMS")}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-extrabold"
                    >
                      <option value="BOTH">Email &amp; SMS</option>
                      <option value="EMAIL">Email Only</option>
                      <option value="SMS">SMS Only</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-5 py-3.5 text-xs font-black text-[var(--accent-contrast)] hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
                  >
                    <GraduationCap className="h-4 w-4" />
                    <span>{submitting ? "Sending Request..." : "Confirm Enrollment Request"}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
export default function CourseDetailPage() { return (<Suspense fallback={<div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex items-center justify-center p-8 text-sm font-bold">Loading course...</div>}><CourseDetailContent /></Suspense>); }
