"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  GraduationCap,
  Users,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
} from "lucide-react";

const REGISTER_ROLES = [
  { key: "STUDENT", label: "Student", icon: GraduationCap, desc: "Join live classes & track progress" },
  { key: "PARENT", label: "Parent", icon: Users, desc: "Monitor child attendance & marks" },
  { key: "TEACHER", label: "Teacher", icon: UserCheck, desc: "Host live Zoom classes (NIC verified)" },
] as const;

function getAge(dob: string): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"STUDENT" | "PARENT" | "TEACHER">("STUDENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nic, setNic] = useState("");
  const [dob, setDob] = useState("");
  const [grade, setGrade] = useState("");
  const [parentNic, setParentNic] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const age = role === "STUDENT" ? getAge(dob) : null;
  const isUnder18 = age !== null && age < 18;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name,
          email,
          password,
          nic,
          dob,
          grade,
          parentNic,
          qualifications,
          bio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      router.push(data.redirect || `/dashboard/${role.toLowerCase()}`);
      router.refresh();
    } catch {
      setError("Network error during registration.");
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)] px-6 py-14 flex items-center justify-center">
      <style jsx>{`
        @keyframes studyFloatSlow {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(0, -14px, 0) rotate(3deg);
          }
        }
        @keyframes studyDrift {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(10px, 12px, 0) rotate(-4deg);
          }
        }
        @keyframes studyOrbit {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        .study-float {
          animation: studyFloatSlow 7s ease-in-out infinite;
        }
        .study-drift {
          animation: studyDrift 9s ease-in-out infinite;
        }
        .study-orbit {
          animation: studyOrbit 34s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .study-float,
          .study-drift,
          .study-orbit {
            animation: none;
          }
        }
      `}</style>

      {/* SUBTLE STUDY-RELATED BACKGROUND ANIMATION */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <svg
          viewBox="0 0 180 120"
          className="study-float absolute -top-4 left-[6%] w-40 sm:w-48 text-[var(--accent-secondary)] opacity-20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M90 26 C66 14, 34 16, 14 26 L14 98 C34 88, 66 86, 90 98 Z" />
          <path d="M90 26 C114 14, 146 16, 166 26 L166 98 C146 88, 114 86, 90 98 Z" />
          <line x1="90" y1="26" x2="90" y2="98" />
          <line x1="30" y1="44" x2="72" y2="41" strokeDasharray="4 4" />
          <line x1="30" y1="58" x2="72" y2="55" strokeDasharray="4 4" />
          <line x1="108" y1="41" x2="150" y2="44" strokeDasharray="4 4" />
          <line x1="108" y1="55" x2="150" y2="58" strokeDasharray="4 4" />
        </svg>

        <svg
          viewBox="0 0 160 160"
          className="study-orbit absolute top-10 right-[8%] w-36 sm:w-44 text-[var(--text-muted)] opacity-15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        >
          <circle cx="80" cy="80" r="62" strokeDasharray="6 6" />
          <circle cx="80" cy="80" r="42" />
          <polygon points="80,22 130,108 30,108" />
        </svg>

        <svg
          viewBox="0 0 180 110"
          className="study-drift absolute bottom-8 left-[10%] w-36 sm:w-44 text-[var(--text-muted)] opacity-15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <polygon points="90,14 164,46 90,78 16,46" />
          <path d="M44 60 V86 C44 96, 136 96, 136 86 V60" />
          <line x1="152" y1="52" x2="152" y2="90" />
          <circle cx="152" cy="93" r="4" fill="currentColor" />
        </svg>

        <svg
          viewBox="0 0 160 140"
          className="study-float absolute bottom-10 right-[9%] w-36 sm:w-44 text-[var(--accent-secondary)] opacity-20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="24" y="20" width="76" height="96" rx="8" />
          <line x1="38" y1="42" x2="86" y2="42" />
          <line x1="38" y1="58" x2="86" y2="58" />
          <line x1="38" y1="74" x2="70" y2="74" />
          <path d="M116 32 L134 38 L112 104 L98 112 L96 96 Z" />
        </svg>
      </div>

      {/* REGISTER CARD */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              <BookOpen className="h-3.5 w-3.5" /> HomeTuition.lk
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              New Registration
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">Create Your Account</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Choose your role to register for Home Tuition Sri Lanka.
          </p>
        </div>

        {/* 3 REGISTRATION ROLES */}
        <div className="grid sm:grid-cols-3 gap-3">
          {REGISTER_ROLES.map((r) => {
            const Icon = r.icon;
            const active = role === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  setRole(r.key);
                  setError("");
                }}
                className={`rounded-2xl border p-4 text-left space-y-1.5 transition ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm"
                    : "border-[var(--border-subtle)] bg-[var(--bg-main)]/75 hover:border-[var(--accent-secondary)]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <p className="font-extrabold text-sm">{r.label}</p>
                <p className={`text-xs ${active ? "opacity-90" : "text-[var(--text-muted)]"}`}>
                  {r.desc}
                </p>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-4 pr-11 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[var(--text-muted)] hover:text-[var(--text-main)] transition"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {role === "STUDENT" && (
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/65 p-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                    Grade / Stream
                  </label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="e.g. Grade 10 / A/L Maths"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                  />
                </div>
              </div>

              {isUnder18 && (
                <div className="space-y-2 rounded-xl border border-[var(--accent-secondary)]/50 bg-[var(--accent-secondary)]/10 p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--accent-secondary)]">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>Student is under 18 — Registered Parent NIC is mandatory</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={parentNic}
                    onChange={(e) => setParentNic(e.target.value)}
                    placeholder="Enter Parent/Guardian Sri Lankan NIC (e.g. 198045678912)"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                  />
                </div>
              )}
            </div>
          )}

          {(role === "PARENT" || role === "TEACHER") && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Sri Lankan NIC Number
              </label>
              <input
                type="text"
                required
                value={nic}
                onChange={(e) => setNic(e.target.value)}
                placeholder="e.g. 199012345678 or 901234567V"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
              />
            </div>
          )}

          {role === "TEACHER" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Academic Qualifications
                </label>
                <input
                  type="text"
                  required
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  placeholder="e.g. B.Sc. (Hons), University of Colombo"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Teaching Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Subjects taught, mediums, and teaching experience..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-extrabold text-[var(--accent-contrast)] hover:opacity-95 transition disabled:opacity-50"
          >
            <span>{loading ? "Creating Account..." : `Register as ${role}`}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
          Already have an account?{" "}
          <Link href="/login" className="font-extrabold text-[var(--accent-secondary)] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}