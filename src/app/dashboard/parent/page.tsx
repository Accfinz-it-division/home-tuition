"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import { PayMethodModal, type PayMethodSubmission } from "@/components/PayMethodModal";
import {
  LayoutDashboard,
  User,
  ClipboardCheck,
  Award,
  CreditCard,
  Video,
  FileText,
  Download,
} from "lucide-react";

type ChildCourse = {
  id: string;
  title: string;
  monthlyFee: number;
  medium: string;
};

type ChildEnrollment = {
  id: string;
  status?: string;
  course: ChildCourse;
};

type ChildAttendance = {
  id: string;
  date: string;
  status: string;
  course?: { title: string } | null;
};

type ChildExam = {
  id: string;
  title: string;
  score: number;
  total: number;
  course?: { title: string } | null;
};

type ChildPayment = {
  id: string;
  month: string;
  amount: number;
  status: string;
  orderId: string | null;
  paidAt?: string | null;
  course?: { title: string } | null;
};

type LinkedChild = {
  id: string;
  name: string;
  email: string;
  grade: string | null;
  enrollments: ChildEnrollment[];
  attendances: ChildAttendance[];
  exams: ChildExam[];
  payments: ChildPayment[];
};

export default function ParentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [parent, setParent] = useState<{
    id: string;
    name: string;
    email: string;
    nic: string | null;
  } | null>(null);
  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  const [payCourseId, setPayCourseId] = useState("");
  const [payMonth, setPayMonth] = useState("2026-12");
  const [payMethodOpen, setPayMethodOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/parent/overview");
    if (!res.ok) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    const list: LinkedChild[] = data.children || [];
    setParent(data.parent);
    setChildren(list);
    if (list.length > 0) {
      setSelectedChildId((prev) => prev || list[0].id);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  function handleOpenParentPayMethod(e: React.FormEvent) {
    e.preventDefault();
    if (!activeChild || !payCourseId) return;
    setStatusBanner("");
    setPayMethodOpen(true);
  }

  async function handleSubmitParentPayMethod(submission: PayMethodSubmission) {
    if (!activeChild) {
      return { ok: false, error: "No linked child selected." };
    }
    const res = await fetch("/api/parent/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: activeChild.id,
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
      setStatusBanner("Bank deposit slip submitted for " + payMonth + " - pending admin verification.");
    } else {
      setStatusBanner("Online payment receipt submitted for " + payMonth + " - pending admin verification.");
    }

    await loadData();
    return {
      ok: true,
      orderId: data.payment?.orderId,
    };
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex items-center justify-center">
        <p className="font-bold">Loading Parent Workspace...</p>
      </div>
    );
  }

  const activeChild =
    children.find((c) => c.id === selectedChildId) || children[0] || null;

  const enrolledCount = activeChild?.enrollments.length || 0;
  const attList = activeChild?.attendances || [];
  const presentCount = attList.filter((a) => a.status === "PRESENT").length;
  const attendancePct =
    attList.length > 0 ? Math.round((presentCount / attList.length) * 100) : 0;

  const examList = activeChild?.exams || [];
  const avgScorePct =
    examList.length > 0
      ? Math.round(
          (examList.reduce((sum, ex) => sum + (ex.score / Math.max(ex.total, 1)) * 100, 0) /
            examList.length)
        )
      : 0;

  const paymentList = activeChild?.payments || [];
  const paidTotal = paymentList
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = paymentList
    .filter((p) => p.status !== "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  const selectedReceipt =
    paymentList.find((p) => p.id === selectedReceiptId) || paymentList[0] || null;

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "Child profile", icon: User },
    { id: "attendance", label: "Attendance", icon: ClipboardCheck },
    { id: "marks", label: "Marks", icon: Award },
    { id: "payments", label: "Payments", icon: CreditCard, badge: paymentList.length },
    { id: "recordings", label: "Recordings & sessions", icon: Video },
  ];

  function handleDownloadReceipt(item: ChildPayment) {
    const content = [
      "HomeTuition.lk - Official Fee Receipt",
      "Receipt Ref: " + (item.orderId || item.id),
      "Student: " + (activeChild?.name || "Student"),
      "Billing Month: " + item.month,
      "Amount Paid: LKR " + item.amount.toLocaleString(),
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "receipt-" + item.month + "-" + item.id.slice(-6) + ".txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <DashboardShell
      roleLabel="Parent workspace"
      userName={parent?.name || "Parent"}
      userSubtext={parent?.nic ? "NIC: " + parent.nic : "Verified Parent"}
      taglineTitle="Child Safety & Progress"
      taglineBody="Monitor attendance, exam scores & LKR payments linked to your NIC."
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setSelectedReceiptId(null);
        setActiveTab(tab);
      }}
    >
      {/* CHILD SWITCHER IF MULTIPLE CHILDREN ARE LINKED */}
      {children.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-[var(--text-muted)] mr-1">
            Linked Children:
          </span>
          {children.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChildId(ch.id)}
              className={"rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition " + (
                activeChild?.id === ch.id
                  ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-card)]"
              )}
            >
              {ch.name + " (" + (ch.grade || "Student") + ")"}
            </button>
          ))}
        </div>
      )}

      {!activeChild ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center space-y-2">
          <h2 className="text-xl font-black">No Student Linked to Parent NIC</h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            When an under-18 student registers with Parent NIC{" "}
            <strong className="text-[var(--text-main)]">{parent?.nic || "on your profile"}</strong>,
            their live attendance, exam marks, and payments appear here automatically.
          </p>
        </div>
      ) : (
        <>
          {/* ==================== 1. OVERVIEW ==================== */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  Parent workspace Ã‚Â· Following {activeChild.name}&apos;s {activeChild.grade || "learning"} journey
                </p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                  A little insight. A lot of support.
                </h1>
              </div>

              {/* 4 KPI CARDS */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Active courses</p>
                  <p className="text-3xl font-black">{enrolledCount}</p>
                  <p className="text-xs font-bold text-[var(--accent-primary)]">
                    {activeChild.grade || "Enrolled subjects"}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Attendance</p>
                  <p className="text-3xl font-black">{attendancePct}%</p>
                  <p className="text-xs font-bold text-[var(--accent-secondary)]">
                    {presentCount} of {attList.length} sessions
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Average mark</p>
                  <p className="text-3xl font-black">{avgScorePct}%</p>
                  <p className="text-xs font-bold text-[var(--text-muted)]">
                    Across {examList.length} assessments
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-1">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Paid fees</p>
                  <p className="text-2xl sm:text-3xl font-black text-[var(--accent-primary)]">
                    LKR {paidTotal.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-[var(--text-muted)]">
                    {pendingTotal > 0 ? "LKR " + pendingTotal.toLocaleString() + " pending" : "All cleared"}
                  </p>
                </div>
              </div>

              {/* MILESTONE BANNER + ATTENTION CARD */}
              {statusBanner && (
                <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-2.5 text-xs font-bold">
                  {statusBanner}
                </div>
              )}

              <form
                onSubmit={handleOpenParentPayMethod}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[180px] space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Course ({activeChild.name})
                  </label>
                  <select
                    value={payCourseId}
                    onChange={(e) => setPayCourseId(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  >
                    {activeChild.enrollments.map((en) => (
                      <option key={en.course.id} value={en.course.id}>
                        {en.course.title} (LKR {en.course.monthlyFee.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-40 space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Month
                  </label>
                  <input
                    type="month"
                    value={payMonth}
                    onChange={(e) => setPayMonth(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!payCourseId}
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
                >
                  Pay
                </button>
              </form>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
                      {activeChild.name}&apos;s latest course focus
                    </p>
                    <h2 className="text-xl sm:text-2xl font-black">
                      {activeChild.enrollments[0]?.course.title || "No active course yet"}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                      {activeChild.enrollments[0]
                        ? activeChild.enrollments[0].course.medium + " medium | Monthly fee: LKR " + activeChild.enrollments[0].course.monthlyFee.toLocaleString()
                        : "Enroll your child in a subject to view course updates."}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("profile")}
                      className="rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                    >
                      View child profile &rarr;
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
                  <h2 className="text-base font-extrabold">Your attention, please</h2>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                      <span className="font-bold">Latest assessment</span>
                      <span className="font-black text-[var(--accent-primary)]">
                        {examList[0] ? String(examList[0].score) + "/" + String(examList[0].total) : "None"}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                      <span className="font-bold">Latest attendance</span>
                      <span className="font-black text-[var(--accent-secondary)]">
                        {attList[0] ? attList[0].status : "No records"}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-[var(--bg-main)]/70 px-3.5 py-2.5">
                      <span className="font-bold">Fee status</span>
                      <span className="font-black">
                    {pendingTotal > 0 ? "LKR " + pendingTotal.toLocaleString() + " pending" : "All cleared"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* LEARNING PROGRESS + RECENT MARKS */}
              {statusBanner && (
                <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-2.5 text-xs font-bold">
                  {statusBanner}
                </div>
              )}

              <form
                onSubmit={handleOpenParentPayMethod}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[180px] space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Course ({activeChild.name})
                  </label>
                  <select
                    value={payCourseId}
                    onChange={(e) => setPayCourseId(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  >
                    {activeChild.enrollments.map((en) => (
                      <option key={en.course.id} value={en.course.id}>
                        {en.course.title} (LKR {en.course.monthlyFee.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-40 space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Month
                  </label>
                  <input
                    type="month"
                    value={payMonth}
                    onChange={(e) => setPayMonth(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!payCourseId}
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
                >
                  Pay
                </button>
              </form>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-extrabold">Learning progress</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Recent exam scores from database
                    </p>
                  </div>
                  {examList.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">No exam scores recorded yet.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-end h-36 pt-3 border-b border-[var(--border-subtle)] pb-3">
                      {examList.slice(0, 4).map((ex, idx) => {
                        const pct = Math.min(
                          100,
                          Math.max(8, Math.round((ex.score / Math.max(ex.total, 1)) * 100))
                        );
                        return (
                          <div key={ex.id} className="flex flex-col items-center gap-1.5 h-full justify-end">
                            <span className="text-xs font-black">{pct}%</span>
                            <div className="h-20 w-full flex items-end justify-center">
                              <div
                          style={{ height: String(pct) + "%" }}
                                className={"w-7 rounded-t-lg " + (idx % 2 === 0 ? "bg-[var(--accent-primary)]" : "bg-[var(--accent-secondary)]")}
                              />
                            </div>
                            <span className="text-[11px] font-bold text-[var(--text-muted)] truncate max-w-full">
                              {ex.title}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">Enrolled subjects</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("marks")}
                      className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
                    >
                      Marks &rarr;
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)] text-xs">
                    {activeChild.enrollments.map((en) => (
                      <div key={en.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold truncate">{en.course.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">{en.course.medium}</p>
                        </div>
                        <span className="font-extrabold text-[var(--accent-primary)] shrink-0">
                          {en.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. CHILD PROFILE ==================== */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  Parent workspace / Child profile
                </p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                  {activeChild.name}&apos;s learning journey
                </h1>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                </p>
              </div>

              {statusBanner && (
                <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-2.5 text-xs font-bold">
                  {statusBanner}
                </div>
              )}

              <form
                onSubmit={handleOpenParentPayMethod}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[180px] space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Course ({activeChild.name})
                  </label>
                  <select
                    value={payCourseId}
                    onChange={(e) => setPayCourseId(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  >
                    {activeChild.enrollments.map((en) => (
                      <option key={en.course.id} value={en.course.id}>
                        {en.course.title} (LKR {en.course.monthlyFee.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-40 space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Month
                  </label>
                  <input
                    type="month"
                    value={payMonth}
                    onChange={(e) => setPayMonth(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!payCourseId}
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
                >
                  Pay
                </button>
              </form>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                  <h2 className="text-base font-extrabold">Student profile</h2>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                      <span className="text-[var(--text-muted)]">Full name</span>
                      <span className="font-bold">{activeChild.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                      <span className="text-[var(--text-muted)]">Grade</span>
                      <span className="font-bold">{activeChild.grade || "Not specified"}</span>
                    </div>
                    <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                      <span className="text-[var(--text-muted)]">Email</span>
                      <span className="font-bold">{activeChild.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Linked Parent NIC</span>
                      <span className="font-extrabold text-[var(--accent-primary)]">
                        {parent?.nic || "Verified"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                  <h2 className="text-base font-extrabold">Growing with confidence</h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {activeChild.name} has {attendancePct}% attendance across {attList.length} recorded
                    sessions and an average assessment score of {avgScorePct}% across {examList.length}{" "}
                    exams.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3 overflow-x-auto">
                <h2 className="text-base font-extrabold">Enrolled courses</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase text-[var(--text-muted)]">
                      <th className="py-2.5 pr-4">Course</th>
                      <th className="py-2.5 pr-4">Medium</th>
                      <th className="py-2.5 pr-4">Monthly Fee</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {activeChild.enrollments.map((en) => (
                      <tr key={en.id}>
                        <td className="py-2.5 pr-4 font-bold">{en.course.title}</td>
                        <td className="py-2.5 pr-4">{en.course.medium}</td>
                        <td className="py-2.5 pr-4 font-extrabold text-[var(--accent-primary)]">
                          LKR {en.course.monthlyFee.toLocaleString()}
                        </td>
                        <td className="py-2.5 font-bold">{en.status}</td>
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
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  Parent workspace / Attendance
                </p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                  Showing up, moving forward.
                </h1>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Overall attendance</p>
                  <p className="text-3xl font-black text-[var(--accent-primary)] mt-1">
                    {attendancePct}%
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    {presentCount} of {attList.length} sessions present
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Sessions attended</p>
                  <p className="text-3xl font-black mt-1">{presentCount}</p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Absent / Late</p>
                  <p className="text-3xl font-black text-[var(--accent-secondary)] mt-1">
                    {Math.max(0, attList.length - presentCount)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {attList.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-6 px-4 text-center text-[var(--text-muted)]">
                          No attendance records found.
                        </td>
                      </tr>
                    ) : (
                      attList.map((a) => (
                        <tr key={a.id}>
                          <td className="py-3 px-4 font-bold">{a.course?.title || "Course"}</td>
                          <td className="py-3 px-4">{new Date(a.date).toLocaleDateString()}</td>
                          <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                            {a.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== 4. MARKS ==================== */}
          {activeTab === "marks" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)]">Parent workspace / Marks</p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                  See the progress behind the marks.
                </h1>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Average score</p>
                  <p className="text-3xl font-black text-[var(--accent-primary)] mt-1">
                    {avgScorePct}%
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Assessments completed</p>
                  <p className="text-3xl font-black mt-1">{examList.length}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                      <th className="py-3 px-4">Assessment</th>
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Mark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {examList.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-6 px-4 text-center text-[var(--text-muted)]">
                          No exam marks published yet.
                        </td>
                      </tr>
                    ) : (
                      examList.map((ex) => (
                        <tr key={ex.id}>
                          <td className="py-3 px-4 font-bold">{ex.title}</td>
                          <td className="py-3 px-4">{ex.course?.title || "Course"}</td>
                          <td className="py-3 px-4 font-black text-[var(--accent-primary)]">
                            {ex.score} / {ex.total}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== 5. PAYMENTS & RECEIPT ==================== */}
          {activeTab === "payments" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  Parent workspace / Payments
                </p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                  Learning, taken care of.
                </h1>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Paid total</p>
                  <p className="text-2xl font-black text-[var(--accent-primary)] mt-1">
                    LKR {paidTotal.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Outstanding</p>
                  <p className="text-2xl font-black text-[var(--accent-secondary)] mt-1">
                    {pendingTotal > 0 ? "LKR " + pendingTotal.toLocaleString() + " pending" : "All cleared"}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <p className="text-xs font-bold text-[var(--text-muted)]">Payment records</p>
                  <p className="text-2xl font-black mt-1">{paymentList.length}</p>
                </div>
              </div>

              {statusBanner && (
                <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 px-4 py-2.5 text-xs font-bold">
                  {statusBanner}
                </div>
              )}

              <form
                onSubmit={handleOpenParentPayMethod}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[180px] space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Course ({activeChild.name})
                  </label>
                  <select
                    value={payCourseId}
                    onChange={(e) => setPayCourseId(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  >
                    {activeChild.enrollments.map((en) => (
                      <option key={en.course.id} value={en.course.id}>
                        {en.course.title} (LKR {en.course.monthlyFee.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-40 space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                    Month
                  </label>
                  <input
                    type="month"
                    value={payMonth}
                    onChange={(e) => setPayMonth(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!payCourseId}
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
                >
                  Pay
                </button>
              </form>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                        <th className="py-3 px-4">Course &amp; Month</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {paymentList.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-6 px-4 text-center text-[var(--text-muted)]">
                            No payment records found.
                          </td>
                        </tr>
                      ) : (
                        paymentList.map((p) => (
                          <tr
                            key={p.id}
                            onClick={() => setSelectedReceiptId(p.id)}
                            className={"cursor-pointer hover:bg-[var(--bg-main)]/50 " + (
                              selectedReceipt?.id === p.id ? "bg-[var(--accent-primary)]/10" : ""
                              )}
                          >
                            <td className="py-3 px-4 font-bold">
                              {p.course?.title || "Course"} Ã‚Â· {p.month}
                            </td>
                            <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                              LKR {p.amount.toLocaleString()}
                            </td>
                            <td className="py-3 px-4 font-bold">{p.status}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {selectedReceipt && (
                  <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-extrabold flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[var(--accent-primary)]" /> Payment receipt
                      </h2>
                      <span className="rounded-full bg-[var(--accent-primary)]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--accent-primary)]">
                        {selectedReceipt.status}
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                        <span className="text-[var(--text-muted)]">Student</span>
                        <span className="font-bold">{activeChild.name}</span>
                      </div>
                      <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                        <span className="text-[var(--text-muted)]">Course</span>
                        <span className="font-bold">{selectedReceipt.course?.title || "Course"}</span>
                      </div>
                      <div className="flex justify-between border-b border-[var(--border-subtle)] pb-2">
                        <span className="text-[var(--text-muted)]">Month</span>
                        <span className="font-bold">{selectedReceipt.month}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Total</span>
                        <span className="font-black text-[var(--accent-primary)]">
                          LKR {selectedReceipt.amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(selectedReceipt)}
                      className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download receipt</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== 6. RECORDINGS & SESSIONS ==================== */}
          {activeTab === "recordings" && (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  Parent workspace / Recordings &amp; sessions
                </p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">
                  A second chance to understand.
                </h1>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/50 text-[11px] uppercase text-[var(--text-muted)]">
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Last Attended Session</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {attList.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-6 px-4 text-center text-[var(--text-muted)]">
                          No class session history available yet.
                        </td>
                      </tr>
                    ) : (
                      attList.map((a) => (
                        <tr key={a.id}>
                          <td className="py-3 px-4 font-bold">{a.course?.title || "Course"}</td>
                          <td className="py-3 px-4">{new Date(a.date).toLocaleDateString()}</td>
                          <td className="py-3 px-4 font-extrabold text-[var(--accent-primary)]">
                            {a.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
      <PayMethodModal
        isOpen={payMethodOpen}
        courseTitle={
          activeChild?.enrollments.find((en) => en.course.id === payCourseId)?.course.title ||
          "Tuition Course"
        }
        courseFee={
          activeChild?.enrollments.find((en) => en.course.id === payCourseId)?.course.monthlyFee ||
          0
        }
        month={payMonth}
        onClose={() => setPayMethodOpen(false)}
        onSubmitPayment={handleSubmitParentPayMethod}
      />
    </DashboardShell>
  );
}
