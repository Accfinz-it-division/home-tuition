import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Video,
  Users,
  BookOpen,
  Award,
  Bell,
  ArrowRight,
  Play,
  GraduationCap,
  Globe,
  TrendingUp,
  Sparkles,
  Clock,
  CheckCircle,
} from "lucide-react";

export default function HomePage() {
  return (
    <>
      {/* ============================================
          HERO SECTION — Premium Education Look
          ============================================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] text-white pt-20 pb-32">
        {/* Decorative Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-teal rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-gold rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 bg-teal/20 border border-teal/40 rounded-full px-4 py-1.5 mb-6">
                <Sparkles size={14} className="text-teal" />
                <span className="text-sm font-semibold text-teal">
                  Sri Lanka's Most Trusted Online Tuition
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
                Learn From Home.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-yellow-300">
                  Grow With Confidence.
                </span>
              </h1>

              <p className="text-lg text-gray-300 mb-8 max-w-lg">
                Live online classes for Grade 1–13, O/L, A/L, Government Exams,
                and Skill Courses. With parent monitoring, recorded classes, and
                verified teachers.
              </p>

              {/* Same Size Buttons */}
              {/* Same Size Buttons */}
<div className="flex flex-col sm:flex-row gap-4 mb-10">
  <Link href="/courses" className="w-full sm:w-56">
    <Button
      variant="gold"
      className="w-full h-14 text-base px-6 flex items-center justify-center gap-2 shadow-xl shadow-gold/30"
    >
      Browse Courses <ArrowRight size={18} />
    </Button>
  </Link>
  <Link href="/teachers" className="w-full sm:w-56">
    <Button
      variant="outline"
      className="w-full h-14 text-base px-6 flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-navy"
    >
      Meet Teachers
    </Button>
  </Link>
</div>
              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-teal" />
                  <span className="text-gray-300">Admin-Verified Teachers</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-teal" />
                  <span className="text-gray-300">Parent Monitoring</span>
                </div>
              </div>
            </div>

            {/* Right - Visual Card */}
            <div className="relative">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-teal to-teal-600 rounded-xl flex items-center justify-center">
                    <GraduationCap className="text-white" size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-white">Live Class in Progress</p>
                    <p className="text-xs text-gray-400">A/L Combined Maths</p>
                  </div>
                  <span className="ml-auto flex items-center gap-1 text-xs text-red-400">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    LIVE
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-2xl font-bold text-teal">50+</p>
                    <p className="text-xs text-gray-400">Students</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <p className="text-2xl font-bold text-gold">98%</p>
                    <p className="text-xs text-gray-400">Attendance</p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Play size={14} className="text-teal" />
                    Recorded Classes Available
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <BookOpen size={14} className="text-teal" />
                    Full LMS Access (Notes, Papers)
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Bell size={14} className="text-teal" />
                    Parent Alerts Enabled
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          STATS SECTION
          ============================================ */}
      <section className="py-12 bg-white dark:bg-navy-900 border-b border-gray-200 dark:border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "50+", label: "Verified Teachers", icon: GraduationCap },
              { number: "100+", label: "Active Courses", icon: BookOpen },
              { number: "500+", label: "Happy Students", icon: Users },
              { number: "98%", label: "Success Rate", icon: TrendingUp },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className="mx-auto text-teal mb-3" size={32} />
                <p className="text-3xl md:text-4xl font-bold text-navy dark:text-white">
                  {stat.number}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          WHY CHOOSE US — Premium Features
          ============================================ */}
      <section className="py-20 px-4 bg-gradient-to-b from-white to-gray-50 dark:from-navy-900 dark:to-navy-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-gold/10 rounded-full px-4 py-1.5 mb-4">
              <Award size={14} className="text-gold-600" />
              <span className="text-sm font-semibold text-gold-600">
                Why Choose Us
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-navy dark:text-white mb-4">
              Built on Trust. <br className="hidden md:block" />
              Powered by <span className="text-teal">Excellence.</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              We solve the trust problem of online tuition with verified
              teachers, recorded classes, and transparent parent tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "Admin-Verified Teachers",
                desc: "Every teacher is verified by our admin team before teaching.",
                gradient: "from-teal to-teal-600",
              },
              {
                icon: Video,
                title: "Recorded Classes",
                desc: "Missed a class? Get the full recording delivered instantly.",
                gradient: "from-teal to-teal-600",
              },
              {
                icon: Users,
                title: "Parent Monitoring",
                desc: "Live attendance, exam marks, and video completion alerts.",
                gradient: "from-teal to-teal-600",
              },
              {
                icon: BookOpen,
                title: "Complete LMS",
                desc: "Notes, past papers, model papers, quizzes all in one place.",
                gradient: "from-teal to-teal-600",
              },
              {
                icon: Award,
                title: "Monthly Exams",
                desc: "Regular exams with marks and reports delivered to parents.",
                gradient: "from-teal to-teal-600",
              },
              {
                icon: Bell,
                title: "WhatsApp & Email Alerts",
                desc: "Get notified instantly on WhatsApp and email for every event.",
                gradient: "from-teal to-teal-600",
              },
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="group p-8 rounded-2xl bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 hover:border-teal dark:hover:border-teal transition-all hover:shadow-xl hover:shadow-teal/10"
                >
                  <div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="text-white" size={26} />
                  </div>
                  <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          CATEGORIES SECTION — Premium
          ============================================ */}
      {/* ============================================
    CATEGORIES SECTION — Premium
    ============================================ */}
{/* ============================================
    CATEGORIES SECTION — Premium Glass Cards
    ============================================ */}
<section className="py-24 px-4 bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] relative overflow-hidden">
  {/* Decorative Background (Optional) */}
  <div className="absolute inset-0 opacity-10 pointer-events-none">
    <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal rounded-full blur-3xl" />
    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
  </div>

  <div className="relative max-w-7xl mx-auto">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold text-white mb-3">
        Explore Our Courses
      </h2>
      <p className="text-gray-400 max-w-2xl mx-auto">
        From Grade 1 to A/L — we've got you covered
      </p>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      {[
        { title: "Grade 1-5", subtitle: "Primary", href: "/courses?category=PRIMARY", icon: GraduationCap },
        { title: "Grade 6-9", subtitle: "Secondary", href: "/courses?category=SECONDARY", icon: BookOpen },
        { title: "O/L (10-11)", subtitle: "O/Levels", href: "/courses?category=OL", icon: Award },
        { title: "A/L (12-13)", subtitle: "A/Levels", href: "/courses?category=AL", icon: TrendingUp },
        { title: "Languages", subtitle: "English, Tamil...", href: "/courses?category=LANGUAGE", icon: Globe },
        { title: "Government", subtitle: "Grama Sevaka, Police", href: "/courses?category=GOV_EXAM", icon: ShieldCheck },
        { title: "Skill Courses", subtitle: "IT, Design, etc.", href: "/courses?category=SKILL", icon: Sparkles },
        { title: "All Courses", subtitle: "View Everything", href: "/courses", icon: ArrowRight },
      ].map((cat, i) => {
        const Icon = cat.icon;
        return (
          <Link
            key={i}
            href={cat.href}
            className="group relative overflow-hidden rounded-2xl p-6 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 hover:border-teal shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-teal group-hover:scale-110 transition-all duration-300">
                <Icon size={24} className="text-teal group-hover:text-white transition-colors" />
              </div>
              <ArrowRight
                size={18}
                className="text-gray-500 group-hover:text-teal group-hover:translate-x-1 transition-all"
              />
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              {cat.subtitle}
            </p>
            <p className="text-lg font-bold text-white group-hover:text-teal transition-colors">
              {cat.title}
            </p>
          </Link>
        );
      })}
    </div>
  </div>
</section>
      {/* ============================================
          TRUST BANNER
          ============================================ */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] text-white">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-gold/20 border border-gold/40 rounded-full px-4 py-1.5 mb-6">
            <Sparkles size={14} className="text-gold" />
            <span className="text-sm font-semibold text-gold">
              Trusted by Parents Across Sri Lanka
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            "Finally, a tuition platform <br />
            <span className="text-gold">parents can trust."</span>
          </h2>

          <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-10">
            With admin-verified teachers, payment-gated access, and real-time
            parent alerts — we've solved the biggest problems of online tuition.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Verified Teachers", desc: "Every teacher is background-checked" },
              { title: "Parent Alerts", desc: "Get notified on WhatsApp & Email" },
              { title: "Payment Protected", desc: "Only paid students get LMS access" },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6"
              >
                <CheckCircle className="text-teal mx-auto mb-3" size={32} />
                <h3 className="font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          FINAL CTA
          ============================================ */}
      <section className="py-20 px-4 bg-white dark:bg-navy-900">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-teal/10 rounded-full px-4 py-1.5 mb-6">
            <Clock size={14} className="text-teal" />
            <span className="text-sm font-semibold text-teal">
              Limited Seats Available
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-navy dark:text-white mb-6">
            Ready to Start Learning?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto">
            Join hundreds of Sri Lankan students learning from the best teachers
            — from the comfort of home.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/courses" className="w-full sm:w-56">
              <Button
                variant="primary"
                className="w-full text-lg px-10 py-4 shadow-xl shadow-teal/30"
              >
                Browse Courses <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
            <Link href="/contact" className="w-full sm:w-56">
              <Button
                variant="outline"
                className="w-full text-lg px-10 py-4"
              >
                Contact Us
              </Button>
            </Link>
          </div>

          <p className="text-sm text-gray-500 mt-8">
            Questions? Chat with us on WhatsApp or Telegram (bottom right).
          </p>
        </div>
      </section>
    </>
  );
}