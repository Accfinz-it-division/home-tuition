"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import { PayMethodModal, type PayMethodSubmission } from "@/components/PayMethodModal";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Award,
  FolderOpen,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Play,
  FileText,
  HelpCircle,
} from "lucide-react";

type CourseItem = {
  id: string;
  title: string;
  description?: string;
  category: string;
  medium: string;
  monthlyFee: number;
  teacher: { name: string };
};

type EnrollmentItem = {
  id: string;
  courseId: string;
  status: string;
  course: CourseItem;
};

type PaymentItem = {
  id: string;
  month: string;
  amount: number;
  status: string;
  orderId: string | null;
  course: { title: string };
};

type AttendanceItem = {
  id: string;
  status: string;
  date: string;
  course: { title: string };
};

type ExamItem = {
  id: string;
  title: string;
  score: number;
  total: number;
  course: { title: string };
};

const QUIZ_OPTIONS = [
  "Review core definitions and key formulas first",
  "Skip worked examples and jump straight to timed past papers",
  "Memorize answers without checking step-by-step reasoning",
];

export default function StudentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [statusBanner, setStatusBanner] = useState("");

  const [student, setStudent] = useState<{
    name: string;
    grade: string | null;
    parentNic: string | null;
  } | null>(null);
  const [allCourses, setAllCourses] = useState<CourseItem[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [attendances, setAttendances] = useState<AttendanceItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);

  const [courseFilter, setCourseFilter] = useState<"ENROLLED" | "ALL">("ENROLLED");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [courseSubTab, setCourseSubTab] = useState<"MATERIALS" | "SESSIONS" | "QUIZ" | "VIDEO">(
    "MATERIALS"
  );
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);

  const [payCourseId, setPayCourseId] = useState("");
  const [payMonth, setPayMonth] = useState("2026-12");
  const [payMethodOpen, setPayMethodOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/student/overview");
      if (!res.ok) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setStudent(data.student || null);
      const coursesList: CourseItem[] = data.courses || data.allCourses || [];
      const enrollmentList: EnrollmentItem[] = data.enrollments || [];
      setAllCourses(coursesList);
      setEnrollments(enrollmentList);
      setPayments(data.payments || []);
      setAttendances(data.attendances || []);
      setExams(data.exams || []);

      if (enrollmentList.length > 0) {
        setSelectedCourseId((prev) => prev || enrollmentList[0].courseId);
        setPayCourseId((prev) => prev || enrollmentList[0].courseId);
      } else if (coursesList.length > 0) {
        setSelectedCourseId((prev) => prev || coursesList[0].id);
        setPayCourseId((prev) => prev || coursesList[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleEnroll(courseId: string) {
    setStatusBanner("");
    const res = await fetch("/api/student/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });
    if (res.ok) {
      setSelectedCourseId(courseId);
      setStatusBanner("Enrolled in course successfully.");
      await loadData();
    } else {
      const errData = await res.json().catch(() => ({}));
      setStatusBanner(errData.error || "Could not enroll in course.");
    }
  }

  function handleOpenPayMethod(e: React.FormEvent) {
    e.preventDefault();
    if (!payCourseId) return;
    setStatusBanner("");
    setPayMethodOpen(true);
  }

  async function handleSubmitPayMethod(submission: PayMethodSubmission) {
    const res = await fetch("/api/student/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: payCourseId,
        month: payMonth,
        method: submission.method,
        referenceNo: submission.referenceNo,
        proofImage: submission.proofImage,
        proofFileName: submission.proofFileName,
        cardLast4: submission.cardLast4,
        cardHolder: submission.cardHolder,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data.error || "Payment failed." };
    }

    if (submission.method === "CARD_PAYMENT") {
      setStatusBanner("Card payment successful for " + payMonth + ".");
    } else if (submission.method === "BANK_DEPOSIT") {
      setStatusBanner(
        "Bank deposit slip submitted for " + payMonth + " - pending admin verification."
      );
    } else {
      setStatusBanner(
        "Online payment receipt submitted for " + payMonth + " - pending admin verification."
      );
    }

    await loadData();
    return {
      ok: true,
      orderId: data.payment?.orderId,
      status: data.payment?.status,
    };
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex items-center justify-center">
        <p className="font-bold">Loading Student Workspace...</p>
      </div>
    );
  }

  const enrolledIds = new Set(enrollments.map((e) => e.courseId));
  const paidCount = payments.filter((p) => p.status === "PAID").length;
  const presentCount = attendances.filter((a) => a.status === "PRESENT").length;
  const attendancePct =
    attendances.length > 0 ? Math.round((presentCount / attendances.length) * 100) : 0;

  const avgExamPct =
    exams.length > 0
      ? Math.round(
          exams.reduce((acc, ex) => acc + (ex.score / Math.max(ex.total, 1)) * 100, 0) /
            exams.length
        )
      : 0;

  const displayedCourses =
    courseFilter === "ENROLLED"
      ? allCourses.filter((c) => enrolledIds.has(c.id))
      : allCourses;

  const activeCourse =
    allCourses.find((c) => c.id === selectedCourseId) ||
    enrollments[0]?.course ||
    allCourses[0] ||
    null;

  const selectedPayCourse =
    allCourses.find((c) => c.id === payCourseId) || activeCourse || null;

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "courses", label: "My courses", icon: BookOpen, badge: enrollments.length },
    { id: "live", label: "Live & recordings", icon: Video },
    { id: "exams", label: "Exams & marks", icon: Award, badge: exams.length },
    { id: "resources", label: "Study materials", icon: FolderOpen },
    { id: "payments", label: "Fee payments", icon: CreditCard, badge: payments.length },
  ];

  return (
    <DashboardShell
      roleLabel="Student workspace"
      userName={student?.name || "Student"}
      userSubtext={student?.grade ? "Grade: " + student.grade : "Student Portal"}
      taglineTitle="Steady Practice Wins"
      taglineBody="Track lessons, live sessions, exam marks, and tuition receipts in one place."
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {statusBanner && (
        <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-2.5 text-xs font-bold">
          {statusBanner}
        </div>
      )}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">
                Welcome back, {student?.name || "Student"}
              </p>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                {activeCourse ? activeCourse.title : "Your Learning Hub"}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                {activeCourse
                  ? activeCourse.medium +
                    " | " +
                    activeCourse.category +
                    " | Teacher: " +
                    activeCourse.teacher.name
                  : "Enroll in a subject from My courses to start learning."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("courses")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
              >
                <span>Continue learning</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("live")}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-extrabold"
              >
                <span>Live classes</span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Enrolled courses</p>
              <p className="text-3xl font-black mt-1">{enrollments.length}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Attendance</p>
              <p className="text-3xl font-black text-[var(--accent-primary)] mt-1">
                {attendancePct}%
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Average mark</p>
              <p className="text-3xl font-black text-[var(--accent-secondary)] mt-1">
                {avgExamPct}%
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Paid receipts</p>
              <p className="text-3xl font-black mt-1">{paidCount}</p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
              <h2 className="text-base font-extrabold">Recent exam scores</h2>
              {exams.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No exam scores recorded yet.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {exams.slice(0, 4).map((ex, idx) => {
                    const pct = Math.min(
                      100,
                      Math.max(8, Math.round((ex.score / Math.max(ex.total, 1)) * 100))
                    );
                    return (
                      <div key={ex.id} className="space-y-1">
                        <div className="flex justify-between font-bold">
                          <span>
                            {ex.title} ({ex.course.title})
                          </span>
                          <span>
                            {ex.score}/{ex.total} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[var(--bg-main)] overflow-hidden">
                          <div
                            style={{ width: String(pct) + "%" }}
                            className={
                              "h-full rounded-full " +
                              (idx % 2 === 0
                                ? "bg-[var(--accent-primary)]"
                                : "bg-[var(--accent-secondary)]")
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
              <h2 className="text-base font-extrabold">Your enrolled subjects</h2>
              {enrollments.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  You have not enrolled in any courses yet.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)] text-xs">
                  {enrollments.map((en) => (
                    <div key={en.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold">{en.course.title}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {en.course.medium} | {en.course.teacher.name}
                        </p>
                      </div>
                      <span className="font-extrabold text-[var(--accent-primary)]">
                        {en.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "courses" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black tracking-tight">My Courses &amp; LMS</h1>
              <p className="text-xs text-[var(--text-muted)]">
                Browse all tuition subjects, enroll in a course, or open lesson materials.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCourseFilter("ENROLLED")}
                className={
                  "rounded-xl px-4 py-2 text-xs font-extrabold " +
                  (courseFilter === "ENROLLED"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-card)]")
                }
              >
                Enrolled ({enrollments.length})
              </button>
              <button
                type="button"
                onClick={() => setCourseFilter("ALL")}
                className={
                  "rounded-xl px-4 py-2 text-xs font-extrabold " +
                  (courseFilter === "ALL"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-card)]")
                }
              >
                All Courses ({allCourses.length})
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {displayedCourses.map((c) => {
              const isEnrolled = enrolledIds.has(c.id);
              const isSelected = activeCourse?.id === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedCourseId(c.id)}
                  className={
                    "cursor-pointer rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition " +
                    (isSelected
                      ? "border-[var(--accent-primary)] bg-[var(--bg-elevated)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)]")
                  }
                >
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                      {c.category} | {c.medium}
                    </p>
                    <h2 className="text-base font-black">{c.title}</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Teacher: {c.teacher.name} | LKR {c.monthlyFee.toLocaleString()}/mo
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                    <span className="text-xs font-extrabold text-[var(--accent-primary)]">
                      {isEnrolled ? "Open Course LMS ->" : "Select Course"}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEnroll(c.id);
                      }}
                      className={
                        "rounded-xl px-3.5 py-1.5 text-xs font-extrabold " +
                        (isEnrolled
                          ? "border border-[var(--border-subtle)] bg-[var(--bg-main)]"
                          : "bg-[var(--accent-primary)] text-[var(--accent-contrast)]")
                      }
                    >
                      {isEnrolled ? "Enrolled" : "Enroll"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {activeCourse && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black">{activeCourse.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Teacher: {activeCourse.teacher.name}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["MATERIALS", "SESSIONS", "QUIZ", "VIDEO"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setCourseSubTab(tab);
                        setQuizChecked(false);
                      }}
                      className={
                        "rounded-xl px-3.5 py-2 text-xs font-extrabold " +
                        (courseSubTab === tab
                          ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-main)]")
                      }
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {courseSubTab === "MATERIALS" && (
                <div className="rounded-xl bg-[var(--bg-main)]/70 p-4 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-extrabold">
                    <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
                    <span>Lesson Notes &amp; Study Guide</span>
                  </div>
                  <p className="text-[var(--text-muted)] leading-relaxed">
                    {activeCourse.description ||
                      "Weekly revision notes, worked examples, and practice worksheets for " +
                        activeCourse.title +
                        "."}
                  </p>
                </div>
              )}

              {courseSubTab === "SESSIONS" && (
                <div className="space-y-2 text-xs">
                  {attendances.filter((a) => a.course.title === activeCourse.title).length === 0 ? (
                    <p className="text-[var(--text-muted)]">
                      No session attendance records for this course yet.
                    </p>
                  ) : (
                    attendances
                      .filter((a) => a.course.title === activeCourse.title)
                      .map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between rounded-xl bg-[var(--bg-main)]/70 px-4 py-2.5"
                        >
                          <span className="font-bold">{att.date}</span>
                          <span className="font-extrabold text-[var(--accent-primary)]">
                            {att.status}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              )}

              {courseSubTab === "QUIZ" && (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-2 font-extrabold">
                    <HelpCircle className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>Quick Concept Check</span>
                  </div>
                  <div className="space-y-2">
                    {QUIZ_OPTIONS.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedOptionIdx(idx);
                          setQuizChecked(false);
                        }}
                        className={
                          "w-full text-left rounded-xl border px-4 py-3 text-xs font-bold transition " +
                          (selectedOptionIdx === idx
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/15"
                            : "border-[var(--border-subtle)] bg-[var(--bg-main)]/60")
                        }
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuizChecked(true)}
                    disabled={selectedOptionIdx === null}
                    className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
                  >
                    Check answer
                  </button>
                  {quizChecked && selectedOptionIdx !== null && (
                    <p className="font-bold text-[var(--accent-primary)]">
                      {selectedOptionIdx === 0
                        ? "Strong study habit - reviewing core ideas before practice builds retention."
                        : "Try reviewing core concepts and worked examples first for steadier accuracy."}
                    </p>
                  )}
                </div>
              )}

              {courseSubTab === "VIDEO" && (
                <div className="rounded-xl bg-[var(--bg-main)]/70 p-4 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-extrabold">
                    <Play className="h-4 w-4 text-[var(--accent-primary)]" />
                    <span>Recorded Class Replay</span>
                  </div>
                  <p className="text-[var(--text-muted)]">
                    Select a recorded session under Live &amp; recordings to watch full class
                    replays.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "live" && (
        <div className="space-y-4">
          <h1 className="text-2xl font-black tracking-tight">Live Classes &amp; Recordings</h1>
          {enrollments.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Enroll in a course first to see live class status and fee access.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {enrollments.map((en) => {
                const isPaid = payments.some(
                  (p) => p.course.title === en.course.title && p.status === "PAID"
                );
                return (
                  <div
                    key={en.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-black">{en.course.title}</h2>
                      <span className="font-extrabold text-[var(--accent-primary)]">
                        {isPaid ? "Access Active" : "Fee Due"}
                      </span>
                    </div>
                    <p className="text-[var(--text-muted)]">
                      Teacher: {en.course.teacher.name} | {en.course.medium}
                    </p>
                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => {
                          setPayCourseId(en.courseId);
                          setActiveTab("payments");
                        }}
                        className="font-extrabold text-[var(--accent-secondary)] hover:underline"
                      >
                        Pay Fee -&gt;
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "exams" && (
        <div className="space-y-4">
          <h1 className="text-2xl font-black tracking-tight">Exams &amp; Marks</h1>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            {exams.length === 0 ? (
              <p className="p-5 text-xs text-[var(--text-muted)]">No exam marks available yet.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">Exam</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {exams.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-3 px-4 font-bold">{ex.title}</td>
                      <td className="py-3 px-4">{ex.course.title}</td>
                      <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                        {ex.score}/{ex.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === "resources" && (
        <div className="space-y-4">
          <h1 className="text-2xl font-black tracking-tight">Study Materials</h1>
          {enrollments.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Enroll in a subject to access course notes and worksheets.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {enrollments.map((en) => (
                <div
                  key={en.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <h2 className="text-sm font-black">{en.course.title}</h2>
                    <p className="text-[var(--text-muted)]">
                      Notes, term summaries &amp; revision sheets
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(en.courseId);
                      setCourseSubTab("MATERIALS");
                      setActiveTab("courses");
                    }}
                    className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-contrast)]"
                  >
                    Open Notes
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "payments" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleOpenPayMethod}
            className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4 text-xs"
          >
            <h2 className="text-base font-extrabold">Pay monthly tuition fee</h2>
            <select
              value={payCourseId}
              onChange={(e) => setPayCourseId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-bold"
            >
              {allCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} (LKR {c.monthlyFee.toLocaleString()})
                </option>
              ))}
            </select>
            <input
              type="month"
              value={payMonth}
              onChange={(e) => setPayMonth(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-xs font-bold"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              Pay Here (LKR)
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 text-xs">
            <h2 className="text-base font-extrabold">Payment history</h2>
            {payments.length === 0 ? (
              <p className="text-[var(--text-muted)]">No payments recorded yet.</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {payments.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">
                        {p.course.title} - {p.month}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Ref: {p.orderId || p.id}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold">LKR {p.amount.toLocaleString()}</p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-primary)]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="pt-2">
        <Link
          href="/"
          className="text-xs font-bold text-[var(--text-muted)] hover:underline"
        >
          Back to home
        </Link>
      </div>

      <PayMethodModal
        isOpen={payMethodOpen}
        courseTitle={selectedPayCourse?.title || "Tuition Course"}
        courseFee={selectedPayCourse?.monthlyFee || 0}
        month={payMonth}
        onClose={() => setPayMethodOpen(false)}
        onSubmitPayment={handleSubmitPayMethod}
      />
    </DashboardShell>
  );
}
