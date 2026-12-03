"use client";

import { useState } from "react";
import { Loader2, CheckCircle } from "lucide-react";

export function EnrollForm({
  courseId,
  courseTitle,
}: {
  courseId: string;
  courseTitle: string;
}) {
  const [status, setStatus] = useState<"idle" | "pending" | "error">("idle");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setLoading(true);
  setErrorMsg("");

  const fd = new FormData(e.currentTarget);
  const email = fd.get("email") as string;

  // ✅ Timeout: 15 seconds
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch("/api/public/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        name: fd.get("name"),
        email,
        phone: fd.get("phone"),
        grade: fd.get("grade"),
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(data.error || "Enrollment failed");
      setStatus("error");
      return;
    }

    setSubmittedEmail(email);
    setStatus("pending");
  } catch (err: any) {
    clearTimeout(timeoutId);
    setLoading(false);
    if (err.name === "AbortError") {
      setErrorMsg("Request timed out. Please try again.");
    } else {
      setErrorMsg("Something went wrong. Please try again.");
    }
    setStatus("error");
  }
}

  if (status === "pending") {
    return (
      <div className="bg-teal/10 border border-teal/30 text-teal p-5 rounded-lg text-center">
        <CheckCircle className="mx-auto mb-2" size={32} />
        <p className="font-bold">Enrollment Request Sent!</p>
        <p className="text-sm mt-2">
          Admin will review your request and send login details to{" "}
          <strong>{submittedEmail}</strong>.
        </p>
      </div>
    );
  }

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="w-full bg-[#0D9488] text-white py-3 rounded-lg font-semibold hover:bg-[#0F766E] transition-colors"
      >
        Enroll Now
      </button>
    );
  }

  return (
    <div className="bg-white dark:bg-navy-800 p-5 rounded-lg border border-gray-200 dark:border-navy-700">
      <h3 className="font-bold text-navy dark:text-white mb-3">
        Enroll in {courseTitle}
      </h3>

      {status === "error" && (
        <div className="bg-red-50 text-red-600 text-sm p-2 rounded mb-3">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          name="name"
          placeholder="Full Name"
          required
          className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-[#0A1F37] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-[#0A1F37] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
        />
        <input
          name="phone"
          placeholder="Phone Number (07XXXXXXXX)"
          required
          className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-[#0A1F37] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
        />
        <input
          name="grade"
          type="number"
          placeholder="Current Grade (e.g., 10)"
          className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-[#0A1F37] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0D9488] text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-[#0F766E] disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Sending...
            </>
          ) : (
            "Send Enrollment Request"
          )}
        </button>
      </form>
    </div>
  );
}