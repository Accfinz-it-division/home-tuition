"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  GraduationCap,
  Users,
  UserCheck,
  LogIn,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
} from "lucide-react";

const ROLES = [
  { key: "STUDENT", label: "Student", icon: GraduationCap },
  { key: "PARENT", label: "Parent", icon: Users },
  { key: "TEACHER", label: "Teacher", icon: UserCheck },
  { key: "ADMIN", label: "Admin", icon: ShieldCheck },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<string>("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [feeRequired, setFeeRequired] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFeeRequired(false);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setFeeRequired(Boolean(data.feeRequired));
        setLoading(false);
        return;
      }
      router.push(data.redirect || `/dashboard/${role.toLowerCase()}`);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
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

      {/* LOGIN CARD */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-secondary)]">
              <BookOpen className="h-3.5 w-3.5" /> HomeTuition.lk
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <LogIn className="h-3.5 w-3.5" /> Portal Sign In
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">Welcome Back</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Choose your portal role and sign in with your account credentials.
          </p>
        </div>

        {/* 4 ROLE SELECTOR BUTTONS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const active = role === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => setRole(r.key)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-xs font-extrabold transition ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm"
                    : "border-[var(--border-subtle)] bg-[var(--bg-main)]/70 text-[var(--text-main)] hover:border-[var(--accent-secondary)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div
            className={`rounded-2xl border px-4 py-3.5 text-sm space-y-1.5 ${
              feeRequired
                ? "border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/15 text-[var(--text-main)]"
                : "border-red-500/40 bg-red-500/10 font-semibold text-red-500"
            }`}
          >
            {feeRequired && (
              <p className="text-xs font-black uppercase tracking-wider text-[var(--accent-secondary)]">
                Fee Payment Required — Please Pay Your Fee
              </p>
            )}
            <p className={feeRequired ? "font-semibold" : ""}>{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary)] py-3.5 text-sm font-extrabold text-[var(--accent-contrast)] hover:opacity-95 transition disabled:opacity-50"
          >
            <span>{loading ? "Signing In..." : `Sign In as ${role}`}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
          New to Home Tuition?{" "}
          <Link href="/register" className="font-extrabold text-[var(--accent-secondary)] hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}