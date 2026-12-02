import Link from "next/link";
import {
  MessageCircle,
  HelpCircle,
  ChevronDown,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";

const faqs = [
  {
    q: "How do I enroll in a course?",
    a: "Browse our courses, click on any course you like, and click 'Enroll Now'. Fill in your basic details and we'll send login credentials to your email and WhatsApp once the admin approves your request.",
    category: "Enrollment",
  },
  {
    q: "How does payment work?",
    a: "Once enrolled, you'll be able to pay securely through our PayHere payment gateway. After payment, you'll get full access to the LMS, recorded classes, and live sessions.",
    category: "Payment",
  },
  {
    q: "What if I miss a live class?",
    a: "Don't worry! All live classes are recorded. You can watch the recording anytime from your dashboard. Parents will also be notified about the missed class.",
    category: "Classes",
  },
  {
    q: "How do parents track their child's progress?",
    a: "Parents get their own dashboard with real-time alerts via WhatsApp and email. They can track attendance, exam marks, payment status, and video completion.",
    category: "Parents",
  },
  {
    q: "Are teachers verified?",
    a: "Yes! Every teacher is admin-verified before they can teach on our platform. We verify qualifications, experience, and conduct background checks.",
    category: "Trust",
  },
  {
    q: "What's included in the LMS?",
    a: "Notes, past papers, model papers, quizzes, updated syllabus books, and teacher's guides. All available for paid students only.",
    category: "LMS",
  },
  {
    q: "Is the first class fee reasonable?",
    a: "Absolutely! We keep the first class fee deliberately lower so you can experience the quality before committing to regular fees.",
    category: "Payment",
  },
  {
    q: "Do you conduct exams?",
    a: "Yes, monthly exams with marks delivered to parents. Plus attendance calendars and monthly parent meetings.",
    category: "Exams",
  },
  {
    q: "Can I access courses on mobile?",
    a: "Yes! Our platform is fully responsive. You can access live classes, LMS, and your dashboard from any device.",
    category: "Access",
  },
  {
    q: "How do I contact support?",
    a: "You can reach us via WhatsApp, Telegram, email, or the contact form on our Contact page. We respond within 24 hours.",
    category: "Support",
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-navy-900">
      {/* ============================================
          HERO SECTION
          ============================================ */}
      <section className="bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-gold/20 border border-gold/40 rounded-full px-4 py-1.5 mb-6">
            <HelpCircle size={14} className="text-gold" />
            <span className="text-sm font-semibold text-gold">
              Frequently Asked Questions
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Got <span className="text-gold">Questions?</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            We've got answers. Browse our most commonly asked questions below.
          </p>
        </div>
      </section>

      {/* ============================================
          FAQ LIST
          ============================================ */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group bg-white dark:bg-navy-800 rounded-2xl border border-gray-200 dark:border-navy-700 overflow-hidden hover:border-teal dark:hover:border-teal transition-all"
            >
              <summary className="cursor-pointer p-6 flex items-center justify-between gap-4 list-none">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-teal/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-teal">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gold-600 bg-gold/10 px-2 py-0.5 rounded mb-1 inline-block">
                      {faq.category}
                    </span>
                    <h3 className="font-bold text-navy dark:text-white group-hover:text-teal transition-colors">
                      {faq.q}
                    </h3>
                  </div>
                </div>
                <ChevronDown
                  size={20}
                  className="text-gray-400 group-open:rotate-180 transition-transform flex-shrink-0"
                />
              </summary>
              <div className="px-6 pb-6 pl-18 text-gray-600 dark:text-gray-300 leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* ============================================
          CTA — Chat with us
          ============================================ */}
      <section className="py-16 px-4 bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] text-white">
        <div className="max-w-3xl mx-auto text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-teal/20 border border-teal/40 flex items-center justify-center">
            <MessageCircle size={32} className="text-teal" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Still Have <span className="text-gold">Questions?</span>
          </h2>
          <p className="text-gray-300 mb-8">
            Our team is here to help you 24/7. Chat with us on WhatsApp or Telegram.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="https://wa.me/94770000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#20BD5A] transition"
            >
              <MessageCircle size={18} /> WhatsApp
            </a>
            <a
              href="https://t.me/HomeTuitionLK"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#0088CC] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#006FA8] transition"
            >
              <Sparkles size={18} /> Telegram
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition"
            >
              <Mail size={18} /> Contact Form
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}