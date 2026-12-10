"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import {
  LayoutDashboard,
  UserCheck,
  BookOpen,
  Users,
  CreditCard,
  FileBarChart2,
  MessageSquareWarning,
  Search,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  ShieldCheck,
  ArrowRight,
  ClipboardCheck,
} from "lucide-react";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  nic: string | null;
  parentNic: string | null;
  grade: string | null;
  qualifications: string | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt?: string;
};

type AdminCourse = {
  id: string;
  title: string;
  description: string;
  category: string;
  medium: string;
  monthlyFee: number;
  teacher: { id: string; name: string; email: string };
  _count: { enrollments: number };
};

type AdminPayment = {
  id: string;
  month: string;
  amount: number;
  status: string;
  orderId: string | null;
  paidAt?: string | null;
  student: { id?: string; name: string; email: string };
  course: { id?: string; title: string };
};

type AdminEnrollment = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  student: {
    id: string;
    name: string;
    email: string;
    grade: string | null;
    parentNic: string | null;
    dob?: string | null;
  };
  course: {
    id: string;
    title: string;
    category: string;
    medium: string;
    monthlyFee: number;
  };
};

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [statusBanner, setStatusBanner] = useState("");
  const [busyEnrollmentId, setBusyEnrollmentId] = useState<string | null>(null);

  const [stats, setStats] = useState({
    totalUsers: 0,
    verifiedTeachers: 0,
    pendingTeachers: 0,
    studentsCount: 0,
    parentsCount: 0,
    coursesCount: 0,
    enrollmentsCount: 0,
    pendingEnrollmentsCount: 0,
    totalRevenue: 0,
  });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([]);

  // Teacher Applications State
  const [appFilter, setAppFilter] = useState<"PENDING" | "APPROVED" | "ALL">("PENDING");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState("");

  // Courses State
  const [courseSearch, setCourseSearch] = useState("");
  const [courseCategoryFilter, setCourseCategoryFilter] = useState("ALL");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("OL");
  const [medium, setMedium] = useState("ENGLISH");
  const [monthlyFee, setMonthlyFee] = useState("3500");
  const [teacherId, setTeacherId] = useState("");

  // Users State
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Payments State
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [settlementRef, setSettlementRef] = useState("");

  // Complaints / Attention Case State
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/overview");
    if (!res.ok) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    const loadedUsers: AdminUser[] = data.users || [];
    const loadedCourses: AdminCourse[] = data.courses || [];
    const loadedPayments: AdminPayment[] = data.payments || [];
    const loadedEnrollments: AdminEnrollment[] = data.enrollments || [];

    setStats(data.stats);
    setUsers(loadedUsers);
    setCourses(loadedCourses);
    setPayments(loadedPayments);
    setEnrollments(loadedEnrollments);

    const teachersList = loadedUsers.filter((u) => u.role === "TEACHER");
    if (teachersList.length > 0) {
      setTeacherId((prev) => prev || teachersList[0].id);
      setSelectedTeacherId((prev) => prev || teachersList[0].id);
    }
    if (loadedCourses.length > 0) {
      setSelectedCourseId((prev) => prev || loadedCourses[0].id);
    }
    if (loadedUsers.length > 0) {
      setSelectedUserId((prev) => prev || loadedUsers[0].id);
    }
    if (loadedPayments.length > 0) {
      setSelectedPaymentId((prev) => prev || loadedPayments[0].id);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateUserField(
    id: string,
    payload: { isVerified?: boolean; isActive?: boolean },
    confirmationMsg: string
  ) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setStatusBanner(confirmationMsg);
      await loadData();
    }
  }

  async function handleEnrollmentDecision(
    enrollmentId: string,
    status: "APPROVED" | "REJECTED",
    studentName: string,
    courseTitle: string
  ) {
    setBusyEnrollmentId(enrollmentId);
    try {
      const res = await fetch(`/api/admin/enrollments/${enrollmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setStatusBanner(
          status === "APPROVED"
            ? `Approved enrollment for ${studentName} in "${courseTitle}".`
            : `Rejected enrollment request from ${studentName} for "${courseTitle}".`
        );
        await loadData();
      }
    } finally {
      setBusyEnrollmentId(null);
    }
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!teacherId) return;
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        category,
        medium,
        monthlyFee: Number(monthlyFee),
        teacherId,
      }),
    });
    if (res.ok) {
      setTitle("");
      setDescription("");
      setShowAddCourse(false);
      setStatusBanner("Course published to live catalog.");
      await loadData();
    }
  }

  async function handleDeleteCourse(id: string) {
    const res = await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusBanner("Course removed from catalog.");
      await loadData();
    }
  }

  async function handleVerifyPayment(id: string) {
    const res = await fetch(`/api/admin/payments/${id}/verify`, { method: "POST" });
    if (res.ok) {
      setStatusBanner(
        settlementRef.trim()
          ? `Payment marked PAID (Ref: ${settlementRef.trim()}).`
          : "Payment marked PAID and reconciled."
      );
      setSettlementRef("");
      await loadData();
    }
  }

  function handleExportSummary() {
    const payload = {
      generatedAt: new Date().toISOString(),
      stats,
      coursesCount: courses.length,
      paymentsCount: payments.length,
      enrollmentsCount: enrollments.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hometuition-admin-report.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatusBanner("Live platform report exported.");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex items-center justify-center">
        <p className="font-bold">Loading Admin Workspace...</p>
      </div>
    );
  }

  const pendingEnrollments = enrollments.filter((e) => e.status === "PENDING");
  const allTeachers = users.filter((u) => u.role === "TEACHER");
  const filteredTeachers = allTeachers.filter((t) => {
    if (appFilter === "PENDING") return !t.isVerified;
    if (appFilter === "APPROVED") return t.isVerified;
    return true;
  });
  const selectedTeacher =
    allTeachers.find((t) => t.id === selectedTeacherId) || filteredTeachers[0] || allTeachers[0] || null;

  const filteredCourses = courses.filter((c) => {
    const matchesCat = courseCategoryFilter === "ALL" || c.category === courseCategoryFilter;
    const q = courseSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.teacher.name.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });
  const selectedCourse =
    courses.find((c) => c.id === selectedCourseId) || filteredCourses[0] || courses[0] || null;

  const filteredUsers = users.filter((u) => {
    const matchesRole = userRoleFilter === "ALL" || u.role === userRoleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.nic || "").toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });
  const selectedUser =
    users.find((u) => u.id === selectedUserId) || filteredUsers[0] || users[0] || null;

  const pendingPayments = payments.filter((p) => p.status !== "PAID");
  const paidPayments = payments.filter((p) => p.status === "PAID");
  const selectedPayment =
    payments.find((p) => p.id === selectedPaymentId) || payments[0] || null;

  const attentionItems = [
    ...pendingEnrollments.map((en) => ({
      id: `enr-${en.id}`,
      ref: `ENR-${en.id.slice(-4).toUpperCase()}`,
      topic: `Enrollment request: ${en.student.name}`,
      raisedBy: en.student.email,
      category: "Enrollment Approval",
      detail: `Course: ${en.course.title} (${en.course.medium}) · Fee: LKR ${en.course.monthlyFee.toLocaleString()}`,
      actionLabel: "Approve Enrollment",
      onAction: () =>
        handleEnrollmentDecision(en.id, "APPROVED", en.student.name, en.course.title),
    })),
    ...allTeachers
      .filter((t) => !t.isVerified)
      .map((t) => ({
        id: `teacher-${t.id}`,
        ref: `APP-${t.id.slice(-4).toUpperCase()}`,
        topic: `Teacher NIC review: ${t.name}`,
        raisedBy: t.email,
        category: "Teacher Verification",
        detail: `${t.qualifications || "Qualifications submitted"} · NIC: ${t.nic || "Not provided"}`,
        actionLabel: "Approve Teacher",
        onAction: () =>
          updateUserField(t.id, { isVerified: true }, `${t.name} approved as verified teacher.`),
      })),
    ...pendingPayments.map((p) => ({
      id: `pay-${p.id}`,
      ref: p.orderId || `PAY-${p.id.slice(-4).toUpperCase()}`,
      topic: `Pending fee (${p.month}): ${p.course.title}`,
      raisedBy: p.student.name,
      category: "Payment Check",
      detail: `Amount: LKR ${p.amount.toLocaleString()} · Student: ${p.student.email}`,
      actionLabel: "Mark PAID",
      onAction: () => handleVerifyPayment(p.id),
    })),
    ...users
      .filter((u) => u.role === "STUDENT" && !u.parentNic)
      .map((s) => ({
        id: `nic-${s.id}`,
        ref: `NIC-${s.id.slice(-4).toUpperCase()}`,
        topic: `Parent NIC link missing: ${s.name}`,
        raisedBy: s.email,
        category: "Child Safety Check",
        detail: `Grade: ${s.grade || "Unspecified"} · Account status: ${s.isActive ? "Active" : "Suspended"}`,
        actionLabel: s.isActive ? "Suspend Account" : "Activate Account",
        onAction: () =>
          updateUserField(
            s.id,
            { isActive: !s.isActive },
            `Updated account status for ${s.name}.`
          ),
      })),
  ];

  const selectedCase =
    attentionItems.find((item) => item.id === selectedCaseId) || attentionItems[0] || null;

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "enrollments", label: "Enrollments", icon: ClipboardCheck, badge: pendingEnrollments.length },
    { id: "teachers", label: "Teacher applications", icon: UserCheck, badge: stats.pendingTeachers },
    { id: "courses", label: "Courses", icon: BookOpen, badge: stats.coursesCount },
    { id: "users", label: "Users", icon: Users, badge: stats.totalUsers },
    { id: "payments", label: "Payments", icon: CreditCard, badge: pendingPayments.length },
    { id: "reports", label: "Reports", icon: FileBarChart2 },
    { id: "complaints", label: "Attention & cases", icon: MessageSquareWarning, badge: attentionItems.length },
  ];

  const chartBars = [
    {
      label: "Students",
      count: stats.studentsCount,
      pct: Math.min(100, Math.max(12, stats.studentsCount * 10)),
    },
    {
      label: "Teachers",
      count: allTeachers.length,
      pct: Math.min(100, Math.max(12, allTeachers.length * 15)),
    },
    {
      label: "Parents",
      count: stats.parentsCount,
      pct: Math.min(100, Math.max(12, stats.parentsCount * 15)),
    },
    {
      label: "Courses",
      count: stats.coursesCount,
      pct: Math.min(100, Math.max(12, stats.coursesCount * 12)),
    },
    {
      label: "Enrolls",
      count: stats.enrollmentsCount,
      pct: Math.min(100, Math.max(12, stats.enrollmentsCount * 8)),
    },
  ];

  return (
    <DashboardShell
      roleLabel="Admin workspace"
      userName="Admin"
      userSubtext="Live DB Control"
      taglineTitle="Sri Lanka Tuition Admin"
      taglineBody="Real-time NIC verification, courses, LKR payments & child safety."
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {statusBanner && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-3 text-xs sm:text-sm font-bold text-[var(--accent-main)]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            {statusBanner}
          </span>
          <button
            type="button"
            onClick={() => setStatusBanner("")}
            className="text-xs underline font-extrabold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ==================== 1. OVERVIEW ==================== */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace · Live platform summary</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              A trusted platform, thoughtfully managed.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Live figures synced directly from your PostgreSQL database.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Active students</p>
              <p className="text-3xl font-black">{stats.studentsCount}</p>
              <p className="text-xs font-bold text-[var(--accent-primary)]">
                {pendingEnrollments.length} pending enrollments
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Verified teachers</p>
              <p className="text-3xl font-black">{stats.verifiedTeachers}</p>
              <p className="text-xs font-bold text-[var(--accent-secondary)]">
                {stats.pendingTeachers} awaiting review
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Monthly revenue</p>
              <p className="text-2xl sm:text-3xl font-black text-[var(--accent-primary)]">
                LKR {stats.totalRevenue.toLocaleString()}
              </p>
              <p className="text-xs font-bold text-[var(--text-muted)]">
                {paidPayments.length} paid transactions
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
              <p className="text-xs font-bold text-[var(--text-muted)]">Pending items</p>
              <p className="text-3xl font-black">{attentionItems.length}</p>
              <p className="text-xs font-bold text-[var(--accent-secondary)]">
                {pendingEnrollments.length} enrollment approvals
              </p>
            </div>
          </div>

          {/* PENDING ENROLLMENTS QUICK APPROVAL ON OVERVIEW */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold">Pending Student Enrollment Requests</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Approve or reject new student enrollment submissions directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("enrollments")}
                className="text-xs font-extrabold text-[var(--accent-primary)] hover:underline"
              >
                View all enrollments &rarr;
              </button>
            </div>

            {pendingEnrollments.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-2">
                No pending enrollment requests right now.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {pendingEnrollments.map((en) => (
                  <div
                    key={en.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="font-extrabold text-sm">
                        {en.student.name}{" "}
                        <span className="font-normal text-[var(--text-muted)]">
                          ({en.student.email})
                        </span>
                      </p>
                      <p className="text-[var(--text-muted)]">
                        Course: <strong className="text-[var(--text-main)]">{en.course.title}</strong> ·{" "}
                        {en.course.medium} · LKR {en.course.monthlyFee.toLocaleString()}
                        {en.student.parentNic ? ` · Parent NIC: ${en.student.parentNic}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyEnrollmentId === en.id}
                        onClick={() =>
                          handleEnrollmentDecision(en.id, "APPROVED", en.student.name, en.course.title)
                        }
                        className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50 cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyEnrollmentId === en.id}
                        onClick={() =>
                          handleEnrollmentDecision(en.id, "REJECTED", en.student.name, en.course.title)
                        }
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-secondary)] disabled:opacity-50 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)] p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                  Your platform at a glance
                </p>
                <h2 className="text-xl sm:text-2xl font-black">Good teaching begins with trust.</h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  Review {pendingEnrollments.length} pending enrollments, {stats.pendingTeachers} teacher applications, and {stats.coursesCount} live courses.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("enrollments")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  <span>Manage enrollments</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("teachers")}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-extrabold"
                >
                  <span>Review teachers</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <h2 className="text-base font-extrabold">Your attention, please</h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                  <span className="font-bold">Pending student enrollments</span>
                  <span className="font-black text-[var(--accent-primary)]">{pendingEnrollments.length}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                  <span className="font-bold">Unverified teacher accounts</span>
                  <span className="font-black text-[var(--accent-secondary)]">{stats.pendingTeachers}</span>
                </div>
                <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                  <span className="font-bold">Pending fee payments</span>
                  <span className="font-black">{pendingPayments.length}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
              <div>
                <h2 className="text-base font-extrabold">Platform distribution</h2>
                <p className="text-xs text-[var(--text-muted)]">Live counts across users, courses &amp; enrollments</p>
              </div>
              <div className="grid grid-cols-5 gap-3 items-end h-40 pt-3 border-b border-[var(--border-subtle)] pb-3">
                {chartBars.map((b, idx) => (
                  <div key={b.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-xs font-black">{b.count}</span>
                    <div className="h-24 w-full flex items-end justify-center">
                      <div
                        style={{ height: `${b.pct}%` }}
                        className={`w-7 rounded-t-lg ${
                          idx % 2 === 0 ? "bg-[var(--accent-primary)]" : "bg-[var(--accent-secondary)]"
                        }`}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-[var(--text-muted)]">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold">Recent platform activity</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("payments")}
                  className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
                >
                  Payments &rarr;
                </button>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {payments.slice(0, 3).map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold truncate">{p.student.name} · {p.course.title}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{p.month} · {p.status}</p>
                    </div>
                    <span className="font-extrabold text-[var(--accent-primary)] shrink-0">
                      LKR {p.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
                {users.slice(0, 2).map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold truncate">{u.name} ({u.role})</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{u.email}</p>
                    </div>
                    <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                      {u.isActive ? "Active" : "Suspended"}
                    </span>
                  </div>
                ))}
                {payments.length === 0 && users.length === 0 && (
                  <p className="py-4 text-[var(--text-muted)]">No database activity recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ENROLLMENTS APPROVAL QUEUE ==================== */}
      {activeTab === "enrollments" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Enrollments</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Student enrollment approvals.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Review student enrollment requests and approve or reject course access.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Parent NIC</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {enrollments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-4 text-center text-[var(--text-muted)]">
                      No enrollment records found.
                    </td>
                  </tr>
                ) : (
                  enrollments.map((en) => (
                    <tr key={en.id}>
                      <td className="py-3 px-4">
                        <p className="font-extrabold">{en.student.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">{en.student.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold">{en.course.title}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {en.course.category} · {en.course.medium} · LKR {en.course.monthlyFee.toLocaleString()}
                        </p>
                      </td>
                      <td className="py-3 px-4">{en.student.parentNic || "—"}</td>
                      <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                        {en.status}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyEnrollmentId === en.id || en.status === "APPROVED"}
                            onClick={() =>
                              handleEnrollmentDecision(en.id, "APPROVED", en.student.name, en.course.title)
                            }
                            className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--accent-contrast)] disabled:opacity-40 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busyEnrollmentId === en.id || en.status === "REJECTED"}
                            onClick={() =>
                              handleEnrollmentDecision(en.id, "REJECTED", en.student.name, en.course.title)
                            }
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--accent-secondary)] disabled:opacity-40 cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== 2. TEACHER APPLICATIONS ==================== */}
      {activeTab === "teachers" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Teacher applications</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Welcome the next great teacher.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Review NIC, qualifications, and activate educator accounts from live records.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
            {(
              [
                { id: "PENDING", label: `Pending (${allTeachers.filter((t) => !t.isVerified).length})` },
                { id: "APPROVED", label: `Verified (${allTeachers.filter((t) => t.isVerified).length})` },
                { id: "ALL", label: `All Teachers (${allTeachers.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAppFilter(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  appFilter === tab.id
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Qualifications</th>
                  <th className="py-3 px-4">NIC</th>
                  <th className="py-3 px-4">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                      No teacher records in this filter.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedTeacherId(t.id)}
                      className={`cursor-pointer transition hover:bg-[var(--bg-main)]/50 ${
                        selectedTeacher?.id === t.id ? "bg-[var(--accent-primary)]/10" : ""
                      }`}
                    >
                      <td className="py-3 px-4 font-extrabold">{t.name}</td>
                      <td className="py-3 px-4">{t.qualifications || "Not specified"}</td>
                      <td className="py-3 px-4">{t.nic || "N/A"}</td>
                      <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                        {t.isVerified ? "Verified · Inspect →" : "Pending review →"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selectedTeacher && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <h2 className="text-base font-extrabold">Applicant details</h2>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Name</span>
                    <span className="font-bold">{selectedTeacher.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Email</span>
                    <span className="font-bold">{selectedTeacher.email}</span>
                  </div>
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">NIC Number</span>
                    <span className="font-bold">{selectedTeacher.nic || "Not provided"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Account State</span>
                    <span className="font-extrabold text-[var(--accent-primary)]">
                      {selectedTeacher.isVerified ? "Verified" : "Pending Verification"} ·{" "}
                      {selectedTeacher.isActive ? "Active" : "Suspended"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4">
                <h2 className="text-base font-extrabold">Qualification &amp; verification decision</h2>
                <div className="rounded-xl bg-[var(--bg-main)]/60 p-4 space-y-1 text-xs">
                  <p className="font-extrabold text-sm">
                    {selectedTeacher.qualifications || "Educator Credentials on File"}
                  </p>
                  <p className="text-[var(--text-muted)]">
                    NIC Reference: {selectedTeacher.nic || "Pending NIC entry"} · Role: {selectedTeacher.role}
                  </p>
                </div>

                <input
                  type="text"
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Optional admin audit note..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs"
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateUserField(
                        selectedTeacher.id,
                        { isVerified: !selectedTeacher.isVerified, isActive: true },
                        `${selectedTeacher.name} verification updated.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{selectedTeacher.isVerified ? "Revoke Verification" : "Approve Teacher"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateUserField(
                        selectedTeacher.id,
                        { isVerified: false, isActive: !selectedTeacher.isActive },
                        `${selectedTeacher.name} account status updated.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-xs font-extrabold"
                  >
                    <XCircle className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>{selectedTeacher.isActive ? "Suspend Account" : "Activate Account"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 3. COURSES ==================== */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Courses</p>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                A well-curated learning catalogue.
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowAddCourse((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              <Plus className="h-4 w-4" />
              <span>{showAddCourse ? "Close Form" : "Add course"}</span>
            </button>
          </div>

          {showAddCourse && (
            <form
              onSubmit={handleCreateCourse}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 grid gap-3 md:grid-cols-3"
            >
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Course title"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-sm"
              />
              <select
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
              >
                {allTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
              >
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
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
              >
                <option value="SINHALA">SINHALA</option>
                <option value="TAMIL">TAMIL</option>
                <option value="ENGLISH">ENGLISH</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  required
                  value={monthlyFee}
                  onChange={(e) => setMonthlyFee(e.target.value)}
                  placeholder="Monthly Fee (LKR)"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-3 md:grid-cols-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
            <div className="md:col-span-2 relative">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Search course title or teacher..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-3.5 py-2 text-xs"
              />
            </div>
            <select
              value={courseCategoryFilter}
              onChange={(e) => setCourseCategoryFilter(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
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
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Teacher</th>
                    <th className="py-3 px-4">Enrolled</th>
                    <th className="py-3 px-4">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                        No courses found in database.
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedCourseId(c.id)}
                        className={`cursor-pointer hover:bg-[var(--bg-main)]/50 ${
                          selectedCourse?.id === c.id ? "bg-[var(--accent-primary)]/10" : ""
                        }`}
                      >
                        <td className="py-3 px-4">
                          <p className="font-extrabold">{c.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {c.category} · {c.medium}
                          </p>
                        </td>
                        <td className="py-3 px-4">{c.teacher.name}</td>
                        <td className="py-3 px-4 font-bold">{c._count.enrollments}</td>
                        <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                          LKR {c.monthlyFee.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedCourse && (
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <h2 className="text-base font-extrabold">{selectedCourse.title}</h2>
                <p className="text-xs text-[var(--text-muted)]">{selectedCourse.description}</p>
                <div className="space-y-2 text-xs pt-1">
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Teacher</span>
                    <span className="font-bold">{selectedCourse.teacher.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Medium &amp; Stream</span>
                    <span className="font-bold">
                      {selectedCourse.medium} · {selectedCourse.category}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Enrolled Students</span>
                    <span className="font-bold">{selectedCourse._count.enrollments}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Monthly Fee</span>
                    <span className="font-black text-[var(--accent-primary)]">
                      LKR {selectedCourse.monthlyFee.toLocaleString()}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCourse(selectedCourse.id)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-extrabold text-[var(--accent-secondary)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Course</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 4. USERS ==================== */}
      {activeTab === "users" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Users</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              People at the heart of the platform.
            </h1>
          </div>

          <div className="grid gap-3 md:grid-cols-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
            <div className="md:col-span-2 relative">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, email, or NIC..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-10 pr-3.5 py-2 text-xs"
              />
            </div>
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
            >
              <option value="ALL">All Roles</option>
              <option value="STUDENT">STUDENT</option>
              <option value="PARENT">PARENT</option>
              <option value="TEACHER">TEACHER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      onClick={() => setSelectedUserId(u.id)}
                      className={`cursor-pointer hover:bg-[var(--bg-main)]/50 ${
                        selectedUser?.id === u.id ? "bg-[var(--accent-primary)]/10" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-extrabold">{u.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">{u.email}</p>
                      </td>
                      <td className="py-3 px-4 font-bold">{u.role}</td>
                      <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                        {u.isActive ? "Active" : "Suspended"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedUser && (
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <h2 className="text-base font-extrabold">{selectedUser.name}</h2>
                <p className="text-xs text-[var(--text-muted)]">{selectedUser.email}</p>
                <div className="space-y-2 text-xs pt-1">
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Role</span>
                    <span className="font-bold">{selectedUser.role}</span>
                  </div>
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">NIC</span>
                    <span className="font-bold">{selectedUser.nic || "—"}</span>
                  </div>
                  <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-[var(--text-muted)]">Parent NIC</span>
                    <span className="font-bold">{selectedUser.parentNic || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Verified</span>
                    <span className="font-bold">{selectedUser.isVerified ? "Yes" : "No"}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateUserField(
                      selectedUser.id,
                      { isActive: !selectedUser.isActive },
                      `Updated account status for ${selectedUser.name}.`
                    )
                  }
                  className="w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  {selectedUser.isActive ? "Suspend Account" : "Activate Account"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 5. PAYMENTS ==================== */}
      {activeTab === "payments" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Payments</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Monthly LKR tuition settlements.
            </h1>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">Student &amp; Course</th>
                    <th className="py-3 px-4">Month</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {payments.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedPaymentId(p.id)}
                      className={`cursor-pointer hover:bg-[var(--bg-main)]/50 ${
                        selectedPayment?.id === p.id ? "bg-[var(--accent-primary)]/10" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-extrabold">{p.student.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">{p.course.title}</p>
                      </td>
                      <td className="py-3 px-4 font-bold">{p.month}</td>
                      <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                        LKR {p.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-extrabold">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedPayment && (
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <h2 className="text-base font-extrabold">Settlement Details</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {selectedPayment.student.name} · {selectedPayment.course.title} ({selectedPayment.month})
                </p>
                <p className="text-xl font-black text-[var(--accent-primary)]">
                  LKR {selectedPayment.amount.toLocaleString()}
                </p>
                <input
                  type="text"
                  value={settlementRef}
                  onChange={(e) => setSettlementRef(e.target.value)}
                  placeholder="Optional PayHere / bank slip ref..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs"
                />
                {selectedPayment.status !== "PAID" && (
                  <button
                    type="button"
                    onClick={() => handleVerifyPayment(selectedPayment.id)}
                    className="w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                  >
                    Mark PAID
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 6. REPORTS ==================== */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Reports</p>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                Platform summary &amp; export.
              </h1>
            </div>
            <button
              type="button"
              onClick={handleExportSummary}
              className="rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              Export JSON Summary
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Total enrollments</p>
              <p className="text-3xl font-black mt-1">{stats.enrollmentsCount}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Published courses</p>
              <p className="text-3xl font-black mt-1">{stats.coursesCount}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <p className="text-xs font-bold text-[var(--text-muted)]">Collected revenue</p>
              <p className="text-2xl font-black text-[var(--accent-primary)] mt-1">
                LKR {stats.totalRevenue.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 overflow-x-auto">
            <h2 className="text-base font-extrabold">Course enrollment &amp; revenue breakdown</h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Medium</th>
                  <th className="py-2.5 pr-4">Students</th>
                  <th className="py-2.5">Monthly Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-bold">{c.title}</td>
                    <td className="py-2.5 pr-4">{c.medium}</td>
                    <td className="py-2.5 pr-4 font-extrabold">{c._count.enrollments}</td>
                    <td className="py-2.5 font-extrabold text-[var(--accent-primary)]">
                      LKR {c.monthlyFee.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== 7. ATTENTION & CASES ==================== */}
      {activeTab === "complaints" && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold text-[var(--text-muted)]">Admin workspace / Attention &amp; cases</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
              Listen carefully. Resolve thoughtfully.
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Live operational items requiring admin review from your database.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Raised by</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {attentionItems.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 px-4 text-center text-[var(--text-muted)]">
                        All pending verifications, fees, and NIC links are up to date.
                      </td>
                    </tr>
                  ) : (
                    attentionItems.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedCaseId(item.id)}
                        className={`cursor-pointer hover:bg-[var(--bg-main)]/50 ${
                          selectedCase?.id === item.id ? "bg-[var(--accent-primary)]/10" : ""
                        }`}
                      >
                        <td className="py-3 px-4 font-extrabold">{item.topic}</td>
                        <td className="py-3 px-4">{item.category}</td>
                        <td className="py-3 px-4">{item.raisedBy}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedCase && (
              <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                <p className="text-[11px] font-extrabold uppercase text-[var(--accent-primary)]">
                  {selectedCase.ref} · {selectedCase.category}
                </p>
                <h2 className="text-base font-extrabold">{selectedCase.topic}</h2>
                <p className="text-xs text-[var(--text-muted)]">{selectedCase.detail}</p>
                <input
                  type="text"
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Resolution note..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => selectedCase.onAction()}
                  className="w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                >
                  {selectedCase.actionLabel}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}