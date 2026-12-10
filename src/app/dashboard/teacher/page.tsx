"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  FolderOpen,
  Award,
  DollarSign,
  Plus,
  CheckCircle2,
  ArrowRight,
  Video,
} from "lucide-react";

type StudentInfo = {
  id: string;
  name: string;
  email: string;
  grade: string | null;
};

type ExamMarkItem = {
  id: string;
  score: number;
  studentId?: string;
  student: { id?: string; name: string };
};

type ExamItem = {
  id: string;
  title: string;
  maxMarks: number;
  marks: ExamMarkItem[];
};

type AttendanceItem = {
  id: string;
  studentId?: string;
  status: string;
  date: string;
  student: { id?: string; name: string };
};

type TeacherCourse = {
  id: string;
  title: string;
  description?: string;
  category: string;
  medium: string;
  monthlyFee: number;
  enrollments: Array<{ id: string; status: string; student: StudentInfo }>;
  attendances: AttendanceItem[];
  exams: ExamItem[];
  resources?: Array<{ id: string; title: string; type: string; url: string }>;
};

export default function TeacherDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [statusBanner, setStatusBanner] = useState("");

  const [teacher, setTeacher] = useState<{
    name: string;
    email: string;
    isVerified: boolean;
    qualifications: string | null;
  } | null>(null);
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");

  // Classes sub-filter
  const [classFilter, setClassFilter] = useState<"ALL" | "UPCOMING" | "COMPLETED">("ALL");

  // Attendance state (roster map by studentId)
  const [attendanceMap, setAttendanceMap] = useState<Record<string, "PRESENT" | "ABSENT">>({});
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Resources state
  const [showUploadResource, setShowUploadResource] = useState(false);
  const [resTitle, setResTitle] = useState("");
  const [resType, setResType] = useState("PDF");
  const [resUrl, setResUrl] = useState("");
  const [localResourcesByCourse, setLocalResourcesByCourse] = useState<
    Record<string, Array<{ id: string; title: string; type: string; url: string; uploaded: string }>>
  >({});

  // Exams & grading state
  const [showCreateExam, setShowCreateExam] = useState(false);
  const [examStudentId, setExamStudentId] = useState("");
  const [examTitle, setExamTitle] = useState("");
  const [examScore, setExamScore] = useState("");
  const [examTotal, setExamTotal] = useState("100");
  const [selectedExamId, setSelectedExamId] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/teacher/overview");
    if (!res.ok) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    const loadedCourses: TeacherCourse[] = data.courses || [];
    setTeacher(data.teacher);
    setCourses(loadedCourses);

    if (loadedCourses.length > 0) {
      const current =
        loadedCourses.find((c) => c.id === selectedCourseId) || loadedCourses[0];
      setSelectedCourseId(current.id);

      const initialAtt: Record<string, "PRESENT" | "ABSENT"> = {};
      current.enrollments.forEach((en) => {
        const latest = current.attendances.find(
          (a) => a.studentId === en.student.id || a.student.name === en.student.name
        );
        initialAtt[en.student.id] = latest?.status === "ABSENT" ? "ABSENT" : "PRESENT";
      });
      setAttendanceMap(initialAtt);

      if (current.enrollments[0]) {
        setExamStudentId((prev) => prev || current.enrollments[0].student.id);
      }
      if (current.exams[0]) {
        setSelectedExamId((prev) => prev || current.exams[0].id);
      }
    }
    setLoading(false);
  }, [router, selectedCourseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) || courses[0] || null;

  function selectCourseAndSync(course: TeacherCourse) {
    setSelectedCourseId(course.id);
    const nextAtt: Record<string, "PRESENT" | "ABSENT"> = {};
    course.enrollments.forEach((en) => {
      const latest = course.attendances.find(
        (a) => a.studentId === en.student.id || a.student.name === en.student.name
      );
      nextAtt[en.student.id] = latest?.status === "ABSENT" ? "ABSENT" : "PRESENT";
    });
    setAttendanceMap(nextAtt);
    setExamStudentId(course.enrollments[0]?.student.id || "");
    setSelectedExamId(course.exams[0]?.id || "");
  }

  async function handleSaveAllAttendance() {
    if (!activeCourse || activeCourse.enrollments.length === 0) return;
    setSavingAttendance(true);
    setStatusBanner("");
    await Promise.all(
      activeCourse.enrollments.map((en) =>
        fetch("/api/teacher/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId: activeCourse.id,
            studentId: en.student.id,
            status: attendanceMap[en.student.id] || "PRESENT",
          }),
        })
      )
    );
    setSavingAttendance(false);
    setStatusBanner(`Attendance saved for ${activeCourse.title}.`);
    await loadData();
  }

  function handleMarkAllPresent() {
    if (!activeCourse) return;
    const allPresent: Record<string, "PRESENT" | "ABSENT"> = {};
    activeCourse.enrollments.forEach((en) => {
      allPresent[en.student.id] = "PRESENT";
    });
    setAttendanceMap(allPresent);
  }

  async function handleAddExam(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCourse || !examStudentId) return;
    setStatusBanner("");
    const res = await fetch("/api/teacher/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: activeCourse.id,
        studentId: examStudentId,
        title: examTitle,
        score: Number(examScore),
        total: Number(examTotal),
      }),
    });
    if (res.ok) {
      setExamTitle("");
      setExamScore("");
      setShowCreateExam(false);
      setStatusBanner("Assessment score published to database.");
      await loadData();
    }
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCourse || !resTitle.trim()) return;
    setStatusBanner("");

    try {
      await fetch("/api/teacher/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: activeCourse.id,
          title: resTitle.trim(),
          type: resType,
          url: resUrl.trim() || "#",
        }),
      });
    } catch {
      // Keep local list updated if dedicated resource POST route isn't present
    }

    const newItem = {
      id: `res-${Date.now()}`,
      title: resTitle.trim(),
      type: resType,
      url: resUrl.trim() || "#",
      uploaded: new Date().toISOString().slice(0, 10),
    };
    setLocalResourcesByCourse((prev) => ({
      ...prev,
      [activeCourse.id]: [newItem, ...(prev[activeCourse.id] || [])],
    }));
    setResTitle("");
    setResUrl("");
    setShowUploadResource(false);
    setStatusBanner(`Resource "${newItem.title}" added to ${activeCourse.title}.`);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex items-center justify-center">
        <p className="font-bold">Loading Teacher Workspace...</p>
      </div>
    );
  }

  const allAttendance = courses.flatMap((c) => c.attendances);
  const presentTotal = allAttendance.filter((a) => a.status === "PRESENT").length;
  const attendancePct =
    allAttendance.length > 0 ? Math.round((presentTotal / allAttendance.length) * 100) : 0;

  const allExams = courses.flatMap((c) =>
    c.exams.map((ex) => ({ ...ex, courseTitle: c.title, courseId: c.id }))
  );
  const totalStudents = courses.reduce((sum, c) => sum + c.enrollments.length, 0);
  const totalEarnings = courses.reduce(
    (sum, c) => sum + c.enrollments.length * c.monthlyFee,
    0
  );

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "classes", label: "Classes", icon: BookOpen, badge: courses.length },
    { id: "attendance", label: "Attendance", icon: ClipboardCheck },
    { id: "resources", label: "Resources", icon: FolderOpen },
    { id: "exams", label: "Exams", icon: Award, badge: allExams.length },
    { id: "earnings", label: "Earnings", icon: DollarSign },
  ];

  const activeRoster = activeCourse?.enrollments || [];
  const rosterPresentCount = activeRoster.filter(
    (en) => (attendanceMap[en.student.id] || "PRESENT") === "PRESENT"
  ).length;
  const rosterAbsentCount = Math.max(0, activeRoster.length - rosterPresentCount);

  const activeResources = [
    ...(activeCourse ? localResourcesByCourse[activeCourse.id] || [] : []),
    ...(activeCourse?.resources || []).map((r) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      url: r.url,
      uploaded: "Saved",
    })),
  ];

  const selectedExam =
    allExams.find((ex) => ex.id === selectedExamId) || allExams[0] || null;

  return (
    <DashboardShell
      roleLabel="Teacher workspace"
      userName={teacher?.name || "Teacher"}
      userSubtext={teacher?.isVerified ? "NIC Verified Educator" : "Verification Pending"}
      taglineTitle="Teacher Workspace"
      taglineBody="Classes, attendance, resources, exams & LKR batch earnings."
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {statusBanner && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-3 text-xs sm:text-sm font-bold">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            {statusBanner}
          </span>
          <button
            type="button"
            onClick={() => setStatusBanner("")}
            className="text-xs font-extrabold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ==================== 1. OVERVIEW ==================== */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">
              Teacher workspace · Welcome back, {teacher?.name || "Educator"}
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Welcome back, {teacher?.name?.split(" ")[0] || "Teacher"}.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Live teaching summary synced from your enrolled batches, attendance &amp; exams.
            </p>
          </div>

          {/* 4 KPI CARDS */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Active classes</p>
              <p className="text-3xl font-black">{courses.length}</p>
              <p className="text-xs font-bold text-[var(--accent-primary)]">
                {totalStudents} enrolled students
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Attendance</p>
              <p className="text-3xl font-black">{attendancePct}%</p>
              <p className="text-xs font-bold text-[var(--accent-secondary)]">
                {presentTotal}/{allAttendance.length} marked present
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Exams recorded</p>
              <p className="text-3xl font-black">{allExams.length}</p>
              <p className="text-xs font-bold text-[var(--text-muted)]">Assessments &amp; marks</p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Earnings</p>
              <p className="text-2xl sm:text-3xl font-black text-[var(--accent-primary)]">
                LKR {totalEarnings.toLocaleString()}
              </p>
              <p className="text-xs font-bold text-[var(--text-muted)]">Monthly batch total</p>
            </div>
          </div>

          {/* FEATURED LESSON + ATTENTION PANEL */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                  Your next live class
                </p>
                <h2 className="text-xl sm:text-2xl font-black">
                  {activeCourse ? activeCourse.title : "No course assigned yet"}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  {activeCourse
                    ? `${activeCourse.medium} · ${activeCourse.category} · ${activeCourse.enrollments.length} students`
                    : "Contact admin to assign your teaching batches."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("attendance")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  <Video className="h-4 w-4" />
                  <span>Manage attendance</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("exams")}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-extrabold"
                >
                  <span>Record exam marks</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <h2 className="text-base font-extrabold">Your attention, please</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                  <span className="font-bold">Total enrolled learners</span>
                  <span className="font-black text-[var(--accent-primary)]">{totalStudents}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                  <span className="font-bold">Published exam entries</span>
                  <span className="font-black text-[var(--accent-secondary)]">{allExams.length}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                  <span className="font-bold">NIC verification status</span>
                  <span className="font-black">
                    {teacher?.isVerified ? "Verified" : "Pending"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* CLASS PERFORMANCE + BATCHES SUMMARY */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
              <div>
                <h2 className="text-base font-extrabold">Class performance</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Student count &amp; exam activity per course
                </p>
              </div>
              {courses.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No courses in database yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end h-36 pt-3 border-b border-[var(--border-subtle)] pb-3">
                  {courses.slice(0, 4).map((c, idx) => {
                    const pct = Math.min(100, Math.max(15, c.enrollments.length * 20));
                    return (
                      <div key={c.id} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-xs font-black">{c.enrollments.length}</span>
                        <div className="h-20 w-full flex items-end justify-center">
                          <div
                            style={{ height: `${pct}%` }}
                            className={`w-7 rounded-t-lg ${
                              idx % 2 === 0 ? "bg-[var(--accent-primary)]" : "bg-[var(--accent-secondary)]"
                            }`}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-[var(--text-muted)] truncate max-w-full">
                          {c.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold">Your batches</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("classes")}
                  className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
                >
                  All classes &rarr;
                </button>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {courses.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold truncate">{c.title}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {c.medium} · {c.enrollments.length} enrolled
                      </p>
                    </div>
                    <span className="font-extrabold text-[var(--accent-primary)] shrink-0">
                      LKR {c.monthlyFee.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. CLASSES ==================== */}
      {activeTab === "classes" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Teacher workspace / Classes</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Your classes, ready to inspire.
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
            {(
              [
                { id: "ALL", label: `All classes (${courses.length})` },
                { id: "UPCOMING", label: "Active batches" },
                { id: "COMPLETED", label: "With exam history" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setClassFilter(t.id)}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
                  classFilter === t.id
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeCourse && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-extrabold uppercase text-[var(--accent-secondary)]">
                  Selected Batch
                </p>
                <h2 className="text-xl font-black">{activeCourse.title}</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {activeCourse.medium} · {activeCourse.category} · {activeCourse.enrollments.length} students enrolled
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("attendance")}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
              >
                <span>Manage attendance</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Medium</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {courses
                  .filter((c) => (classFilter === "COMPLETED" ? c.exams.length > 0 : true))
                  .map((c) => (
                    <tr key={c.id} className="hover:bg-[var(--bg-main)]/50">
                      <td className="py-3 px-4 font-extrabold">{c.title}</td>
                      <td className="py-3 px-4">{c.medium}</td>
                      <td className="py-3 px-4 font-bold">{c.enrollments.length} enrolled</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            selectCourseAndSync(c);
                            setActiveTab("attendance");
                          }}
                          className="font-extrabold text-[var(--accent-primary)] hover:underline"
                        >
                          Attendance &rarr;
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== 3. ATTENDANCE ==================== */}
      {activeTab === "attendance" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-muted)]">Teacher workspace / Attendance</p>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                Every learner accounted for.
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {courses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCourseAndSync(c)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                    activeCourse?.id === c.id
                      ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                      : "bg-[var(--bg-card)] border border-[var(--border-subtle)]"
                  }`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Class roster</p>
              <p className="text-3xl font-black mt-1">{activeRoster.length} students</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Marked present</p>
              <p className="text-3xl font-black text-[var(--accent-primary)] mt-1">
                {rosterPresentCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Marked absent</p>
              <p className="text-3xl font-black text-[var(--accent-secondary)] mt-1">
                {rosterAbsentCount}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Grade</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Mark attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {activeRoster.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                      No students enrolled in this course.
                    </td>
                  </tr>
                ) : (
                  activeRoster.map((en) => {
                    const currentStatus = attendanceMap[en.student.id] || "PRESENT";
                    return (
                      <tr key={en.id}>
                        <td className="py-3 px-4 font-extrabold">{en.student.name}</td>
                        <td className="py-3 px-4">{en.student.grade || "Student"}</td>
                        <td className="py-3 px-4 font-bold">{currentStatus}</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setAttendanceMap((prev) => ({
                                  ...prev,
                                  [en.student.id]: "PRESENT",
                                }))
                              }
                              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                                currentStatus === "PRESENT"
                                  ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                                  : "border border-[var(--border-subtle)]"
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAttendanceMap((prev) => ({
                                  ...prev,
                                  [en.student.id]: "ABSENT",
                                }))
                              }
                              className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
                                currentStatus === "ABSENT"
                                  ? "bg-[var(--accent-secondary)] text-[var(--accent-contrast)]"
                                  : "border border-[var(--border-subtle)]"
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={savingAttendance || activeRoster.length === 0}
              onClick={handleSaveAllAttendance}
              className="rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
            >
              {savingAttendance ? "Saving..." : "Save attendance"}
            </button>
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-extrabold"
            >
              Mark all present
            </button>
          </div>
        </div>
      )}

      {/* ==================== 4. RESOURCES ==================== */}
      {activeTab === "resources" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-muted)]">Teacher workspace / Resources</p>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                Good lessons live beyond class.
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowUploadResource((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              <Plus className="h-4 w-4" />
              <span>{showUploadResource ? "Close" : "+ Upload new resource"}</span>
            </button>
          </div>

          {showUploadResource && (
            <form
              onSubmit={handleAddResource}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 grid gap-3 md:grid-cols-4"
            >
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Resource title (e.g. Unit 04 Notes)"
                className="md:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-sm"
              />
              <select
                value={resType}
                onChange={(e) => setResType(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
              >
                <option value="PDF">PDF</option>
                <option value="VIDEO">VIDEO</option>
                <option value="QUIZ">QUIZ</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  placeholder="Link or note URL"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  Publish
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {activeResources.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                      No study resources added yet for {activeCourse?.title || "this course"}.
                    </td>
                  </tr>
                ) : (
                  activeResources.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-extrabold">{r.title}</td>
                      <td className="py-3 px-4">{r.type}</td>
                      <td className="py-3 px-4">{r.uploaded}</td>
                      <td className="py-3 px-4 font-bold text-[var(--accent-primary)]">
                        {r.url !== "#" ? r.url : "Ready"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== 5. EXAMS ==================== */}
      {activeTab === "exams" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-muted)]">Teacher workspace / Exams</p>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                Create the next learning milestone.
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateExam((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              <Plus className="h-4 w-4" />
              <span>{showCreateExam ? "Close Form" : "+ Create assessment & marks"}</span>
            </button>
          </div>

          {showCreateExam && activeCourse && (
            <form
              onSubmit={handleAddExam}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 grid gap-3 md:grid-cols-2"
            >
              <select
                value={examStudentId}
                onChange={(e) => setExamStudentId(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm"
              >
                {activeCourse.enrollments.map((en) => (
                  <option key={en.student.id} value={en.student.id}>
                    {en.student.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Assessment title (e.g. Monthly Term Test)"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm"
              />
              <input
                type="number"
                required
                value={examScore}
                onChange={(e) => setExamScore(e.target.value)}
                placeholder="Score obtained"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  required
                  value={examTotal}
                  onChange={(e) => setExamTotal(e.target.value)}
                  placeholder="Max marks"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  Publish
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">Assessment</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Entries</th>
                    <th className="py-3 px-4">Max Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {allExams.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                        No exams recorded yet.
                      </td>
                    </tr>
                  ) : (
                    allExams.map((ex) => (
                      <tr
                        key={ex.id}
                        onClick={() => setSelectedExamId(ex.id)}
                        className={`cursor-pointer hover:bg-[var(--bg-main)]/50 ${
                          selectedExam?.id === ex.id ? "bg-[var(--accent-primary)]/10" : ""
                        }`}
                      >
                        <td className="py-3 px-4 font-extrabold">{ex.title}</td>
                        <td className="py-3 px-4">{ex.courseTitle}</td>
                        <td className="py-3 px-4 font-bold">{ex.marks.length}</td>
                        <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                          {ex.maxMarks}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedExam && (
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <h2 className="text-base font-extrabold">{selectedExam.title} · Marks</h2>
                <div className="space-y-2 text-xs">
                  {selectedExam.marks.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl bg-[var(--bg-main)]/60 px-3.5 py-2.5"
                    >
                      <span className="font-bold">{m.student.name}</span>
                      <span className="font-black text-[var(--accent-primary)]">
                        {m.score} / {selectedExam.maxMarks}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 6. EARNINGS ==================== */}
      {activeTab === "earnings" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Teacher workspace / Earnings</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Batch earnings &amp; enrollment summary.
            </h1>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Enrolled Students</th>
                  <th className="py-2.5 pr-4">Monthly Fee</th>
                  <th className="py-2.5">Projected Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-bold">{c.title}</td>
                    <td className="py-2.5 pr-4">{c.enrollments.length}</td>
                    <td className="py-2.5 pr-4">LKR {c.monthlyFee.toLocaleString()}</td>
                    <td className="py-2.5 font-black text-[var(--accent-primary)]">
                      LKR {(c.enrollments.length * c.monthlyFee).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
