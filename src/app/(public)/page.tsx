import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  ShieldCheck,
  BookOpen,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Users,
  CreditCard,
  Video,
  Sparkles,
  Award,
  Globe,
  Star,
  CalendarCheck,
  Layers,
} from "lucide-react";

const CATEGORIES = [
  { key: "PRIMARY", title: "Primary (Grade 1–5)", desc: "Grade 5 Scholarship, numeracy & foundational language classes", tag: "Grades 1–5" },
  { key: "SECONDARY", title: "Secondary (Grade 6–9)", desc: "Core school subjects across National & bilingual syllabi", tag: "Grades 6–9" },
  { key: "OL", title: "G.C.E. O/L (Grade 10–11)", desc: "Past paper clinics, model exams & live syllabus revision", tag: "O/L Focus" },
  { key: "AL", title: "G.C.E. A/L (Grade 12–13)", desc: "Science, Combined Maths, Economics & ICT exam mastery", tag: "A/L Streams" },
  { key: "GOVERNMENT", title: "Government Exams", desc: "Banking, SLAS, IQ & competitive public service preparation", tag: "Career Prep" },
  { key: "LANGUAGES", title: "Languages", desc: "Spoken & written English, Sinhala and Tamil fluency courses", tag: "Trilingual" },
  { key: "SKILLS", title: "IT & Digital Skills", desc: "Full-stack web coding, Git & modern digital productivity", tag: "Future Ready" },
];

async function HeroLiveStats() {
  let teachersCount = 20;
  let coursesCount = 20;
  let studentsCount = 0;

  try {
    const [t, c, s] = await Promise.all([
      prisma.user.count({ where: { role: "TEACHER", isVerified: true, isActive: true } }),
      prisma.course.count(),
      prisma.user.count({ where: { role: "STUDENT", isActive: true } }),
    ]);
    if (t > 0) teachersCount = t;
    if (c > 0) coursesCount = c;
    studentsCount = s;
  } catch {
    // Fallback to seeded baseline counts
  }

  return (
    <div
      className="grid grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-[var(--border-subtle)]"
      data-slot="hero-stats"
    >
      <div className="rounded-2xl bg-[var(--bg-card)]/90 p-4 border border-[var(--border-subtle)] shadow-sm">
        <p className="text-2xl sm:text-3xl font-black text-[var(--accent-primary)]">
          {teachersCount}+
        </p>
        <p className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
          NIC-Verified Tutors
        </p>
      </div>
      <div className="rounded-2xl bg-[var(--bg-card)]/90 p-4 border border-[var(--border-subtle)] shadow-sm">
        <p className="text-2xl sm:text-3xl font-black text-[var(--accent-secondary)]">
          {coursesCount}+
        </p>
        <p className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
          Active Courses
        </p>
      </div>
      <div className="rounded-2xl bg-[var(--bg-card)]/90 p-4 border border-[var(--border-subtle)] shadow-sm">
        <p className="text-2xl sm:text-3xl font-black text-[var(--accent-primary)]">
          {studentsCount > 0 ? `${studentsCount}+` : "3 Mediums"}
        </p>
        <p className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]">
          {studentsCount > 0 ? "Active Learners" : "Sinhala · Tamil · English"}
        </p>
      </div>
    </div>
  );
}

async function FeaturedCoursesSection() {
  let featuredCourses: Array<{
    id: string;
    title: string;
    description: string;
    category: string;
    medium: string;
    monthlyFee: number;
    teacher: { name: string; isVerified: boolean; qualifications: string | null };
    _count: { enrollments: number };
  }> = [];

  try {
    featuredCourses = await prisma.course.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        teacher: { select: { name: true, isVerified: true, qualifications: true } },
        _count: { select: { enrollments: true } },
      },
    });
  } catch {
    // Graceful fallback
  }

  return (
    <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/45 px-6 py-20">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--accent-secondary)]">
              Live &amp; Interactive Catalog
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Featured Tuition Classes
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Direct monthly enrollment with verified Sri Lankan educators across all 3 mediums.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-sm font-extrabold text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition"
          >
            <span>Browse All Courses</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredCourses.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
              <GraduationCap className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-extrabold">Upcoming Classes Launching Soon</h3>
            <p className="mx-auto max-w-md text-sm text-[var(--text-muted)]">
              Verified teachers are publishing their Grade 1–13, O/L, A/L, and Skill classes. Register now to get started!
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-3 text-sm font-bold text-[var(--accent-contrast)]"
            >
              <span>Create Student or Teacher Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <div
                key={course.id}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 flex flex-col justify-between space-y-5 shadow-sm hover:-translate-y-1 hover:border-[var(--accent-primary)] transition duration-200"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="rounded-lg bg-[var(--accent-primary)]/15 px-3 py-1 text-[var(--accent-primary)]">
                      {course.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-muted)]">
                      <Globe className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                      {course.medium}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold leading-snug">{course.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="rounded-2xl bg-[var(--bg-elevated)]/65 p-3 space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <Award className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                      <span>{course.teacher.name}</span>
                    </div>
                    {course.teacher.qualifications && (
                      <p className="pl-6 text-[11px] text-[var(--text-muted)] line-clamp-1">
                        {course.teacher.qualifications}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Monthly Fee
                    </p>
                    <p className="text-lg font-black text-[var(--accent-primary)]">
                      LKR {course.monthlyFee.toLocaleString()}
                    </p>
                  </div>
                  <Link
                    href="/dashboard/student"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)] hover:opacity-90 transition"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative border-b border-[var(--border-subtle)] px-6 py-16 lg:py-24">
        <div className="pointer-events-none absolute -top-24 right-10 h-80 w-80 rounded-full bg-[var(--accent-primary)]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-10 h-72 w-72 rounded-full bg-[var(--accent-secondary)]/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-primary)]/30 bg-[var(--bg-card)] px-4 py-1.5 text-xs sm:text-sm font-bold text-[var(--accent-primary)] shadow-sm">
              <Sparkles className="h-4 w-4 text-[var(--accent-secondary)]" />
              <span>Sri Lanka&apos;s NIC-Verified Live Tuition Platform</span>
            </div>

            <h1 className="text-4xl font-black tracking-tight sm:text-6xl leading-[1.1]">
              Structured Online Tuition with{" "}
              <span className="text-[var(--accent-primary)] underline decoration-[var(--accent-secondary)] decoration-4 underline-offset-8">
                Verified Teachers
              </span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
              Live interactive classes in{" "}
              <strong className="text-[var(--text-main)]">Sinhala, Tamil &amp; English</strong>{" "}
              mediums — built with Under-18 Parent NIC safety, attendance &amp; exam tracking, and seamless PayHere LKR billing.
            </p>

            {/* Quick Medium Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
              <span className="text-[var(--text-muted)] mr-1">Browse by Medium:</span>
              <Link
                href="/courses?medium=ENGLISH"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 hover:border-[var(--accent-primary)] transition"
              >
                English Medium
              </Link>
              <Link
                href="/courses?medium=SINHALA"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 hover:border-[var(--accent-primary)] transition"
              >
                සිංහල මාධ්‍යය
              </Link>
              <Link
                href="/courses?medium=TAMIL"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 hover:border-[var(--accent-primary)] transition"
              >
                தமிழ் மொழி
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-[var(--accent-primary)] px-7 py-4 text-base font-extrabold text-[var(--accent-contrast)] shadow-lg transition hover:-translate-y-0.5 hover:opacity-95"
              >
                <span>Explore Live Courses</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-card)] px-7 py-4 text-base font-bold text-[var(--text-main)] transition hover:border-[var(--accent-primary)]"
              >
                <span>Create Free Account</span>
              </Link>
            </div>

            <Suspense
              fallback={
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--border-subtle)]">
                  <div className="rounded-2xl bg-[var(--bg-card)]/70 p-4 border border-[var(--border-subtle)] h-20" />
                  <div className="rounded-2xl bg-[var(--bg-card)]/70 p-4 border border-[var(--border-subtle)] h-20" />
                  <div className="rounded-2xl bg-[var(--bg-card)]/70 p-4 border border-[var(--border-subtle)] h-20" />
                </div>
              }
            >
              <HeroLiveStats />
            </Suspense>
          </div>

          {/* RIGHT TRUST & PARENT SAFETY CARD */}
          <div className="lg:col-span-5">
            <div
              style={{ boxShadow: "var(--shadow-glow)" }}
              className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-primary)]">
                  <ShieldCheck className="h-4 w-4" /> Child Safety First
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-secondary)]">
                  <Star className="h-4 w-4 fill-current" /> 4 Role Portals
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-black leading-snug">
                  Built for Sri Lankan Students &amp; Parents
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Dedicated isolated dashboards for Students, Parents, Teachers, and Admins.
                </p>
              </div>

              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start gap-3 rounded-2xl bg-[var(--bg-elevated)]/75 p-3.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]" />
                  <div>
                    <p className="font-bold">Under-18 Parent NIC Protection</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Students under 18 link directly to a registered Parent NIC for attendance &amp; mark visibility.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-2xl bg-[var(--bg-elevated)]/75 p-3.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
                  <div>
                    <p className="font-bold">NIC &amp; Degree-Verified Educators</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Every tutor&apos;s identity and qualifications are reviewed before publishing classes.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-2xl bg-[var(--bg-elevated)]/75 p-3.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]" />
                  <div>
                    <p className="font-bold">Transparent PayHere LKR Billing</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Simple monthly class fees in Sri Lankan Rupees with instant payment receipts.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <Link
                  href="/teachers"
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] py-3 text-xs font-extrabold hover:border-[var(--accent-primary)] transition"
                >
                  <span>Meet Tutors</span>
                </Link>
                <Link
                  href="/about"
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] py-3 text-xs font-extrabold hover:border-[var(--accent-primary)] transition"
                >
                  <span>Safety Standards</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COURSES FULL-WIDTH SECTION */}
      <Suspense
        fallback={
          <section className="border-b border-[var(--border-subtle)] px-6 py-20 mx-auto max-w-7xl">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center text-sm font-bold text-[var(--text-muted)]">
              Loading featured tuition classes...
            </div>
          </section>
        }
      >
        <FeaturedCoursesSection />
      </Suspense>

      {/* STUDY CATEGORIES (8-CARD BALANCED 4x2 GRID) */}
      <section className="px-6 py-20 mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--accent-secondary)]">
              7 Dedicated Streams
            </span>
            <h2 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight">
              Explore Study Categories
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--accent-primary)] hover:underline"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              href={`/courses?category=${c.key}`}
              className="group relative rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[var(--accent-primary)]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="rounded-2xl bg-[var(--accent-primary)]/15 p-3 text-[var(--accent-primary)] group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-contrast)] transition">
                  <BookOpen className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-bold text-[var(--text-muted)]">
                  {c.tag}
                </span>
              </div>
              <h3 className="font-extrabold text-lg group-hover:text-[var(--accent-primary)] transition">
                {c.title}
              </h3>
              <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">{c.desc}</p>
            </Link>
          ))}

          {/* 8th Card for 4x2 Visual Balance */}
          <Link
            href="/courses"
            className="group relative rounded-3xl border-2 border-dashed border-[var(--accent-primary)]/40 bg-[var(--bg-elevated)]/60 p-6 flex flex-col justify-between transition duration-300 hover:-translate-y-1.5 hover:border-[var(--accent-primary)]"
          >
            <div className="space-y-3">
              <div className="inline-flex rounded-2xl bg-[var(--accent-secondary)]/15 p-3 text-[var(--accent-secondary)]">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold text-lg text-[var(--accent-primary)]">
                Browse All 20+ Classes
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Filter by Grade, Medium, or Subject to find the right tutor for your schedule.
              </p>
            </div>
            <div className="pt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--accent-primary)]">
              <span>Open Course Catalog</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS + ROLE PORTALS */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/35 px-6 py-20">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--accent-secondary)]">
              Simple &amp; Transparent
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              How HomeTuition.lk Works
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 space-y-3 shadow-sm">
              <div className="inline-flex rounded-2xl bg-[var(--accent-primary)]/15 p-3.5 text-[var(--accent-primary)]">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold text-xl">1. Verified Sign-Up</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Register as a Student, Parent, or Teacher. Under-18 students link safely with their Parent&apos;s NIC.
              </p>
            </div>
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 space-y-3 shadow-sm">
              <div className="inline-flex rounded-2xl bg-[var(--accent-secondary)]/15 p-3.5 text-[var(--accent-secondary)]">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold text-xl">2. PayHere LKR Payment</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Enroll in your chosen subject and pay monthly fees securely in Sri Lankan Rupees.
              </p>
            </div>
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 space-y-3 shadow-sm">
              <div className="inline-flex rounded-2xl bg-[var(--accent-primary)]/15 p-3.5 text-[var(--accent-primary)]">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold text-xl">3. Live Classes &amp; Reports</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                Attend scheduled sessions, download study materials, and monitor attendance &amp; exam marks.
              </p>
            </div>
          </div>

          {/* BOTTOM CTA BANNER */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                <Video className="h-4 w-4" /> Ready to Start?
              </span>
              <h3 className="text-2xl sm:text-3xl font-black">
                Join Students, Parents &amp; Teachers Across Sri Lanka
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                Create your role-based account in under a minute and access your personalized dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-3.5 text-sm font-extrabold text-[var(--accent-contrast)] hover:opacity-95 transition"
              >
                <span>Register Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-6 py-3.5 text-sm font-extrabold hover:border-[var(--accent-primary)] transition"
              >
                <span>Sign In to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
