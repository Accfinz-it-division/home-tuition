import { HelpCircle } from "lucide-react";

const FAQS = [
  {
    q: "How do under-18 students register on Home Tuition?",
    a: "For student safety, anyone under 18 must enter a registered Parent or Guardian's Sri Lankan NIC during registration. Their account automatically links to that parent's dashboard.",
  },
  {
    q: "How are teachers verified?",
    a: "Every teacher submits their Sri Lankan NIC and academic qualifications during sign-up. An Admin reviews and approves their profile before they can host live classes.",
  },
  {
    q: "What payment methods are supported?",
    a: "We integrate PayHere Sri Lanka, supporting Visa, MasterCard, LankaQR, Frimi, Genie, and eZ Cash in Sri Lankan Rupees (LKR).",
  },
  {
    q: "Which mediums are classes conducted in?",
    a: "Courses are offered in Sinhala, Tamil, and English mediums across Primary, Secondary, G.C.E. O/L, G.C.E. A/L, Government Exams, Languages, and IT Skills.",
  },
  {
    q: "How can parents monitor their child's progress?",
    a: "Parents log into the Parent Dashboard using their registered account to view live attendance records, monthly exam scores, and fee payment history.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] px-6 py-16">
      <div className="mx-auto max-w-4xl space-y-10">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent-primary)]">
            <HelpCircle className="h-4 w-4" /> Frequently Asked Questions
          </span>
          <h1 className="text-4xl font-extrabold">Got Questions? We&apos;ve Got Answers</h1>
          <p className="text-[var(--text-muted)]">Everything students, parents, and teachers need to know.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-2">
              <h2 className="text-lg font-bold text-[var(--accent-primary)]">{item.q}</h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}