import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Users,
  BookOpen,
  Award,
  Video,
  Bell,
  Target,
  Heart,
  CheckCircle,
  ArrowRight,
  Sparkles,
  GraduationCap,
  Clock,
  Globe,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-navy-900">
      {/* ============================================
          HERO SECTION — Premium Look
          ============================================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] text-white py-24 px-4">
        {/* Decorative Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-teal rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-gold rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-teal/20 border border-teal/40 rounded-full px-4 py-1.5 mb-6">
            <Sparkles size={14} className="text-teal" />
            <span className="text-sm font-semibold text-teal">
              Sri Lanka's Most Trusted Online Tuition
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            About <span className="text-gold">Home Tuition</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
            We're on a mission to make high-quality education accessible to every
            Sri Lankan student — from the comfort of their home.
          </p>
        </div>
      </section>

      {/* ============================================
          OUR STORY SECTION
          ============================================ */}
      <section className="py-20 px-4 bg-white dark:bg-navy-900">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left — Story Text */}
          <div>
            <div className="inline-flex items-center gap-2 bg-gold/10 rounded-full px-4 py-1.5 mb-4">
              <Heart size={14} className="text-gold-600" />
              <span className="text-sm font-semibold text-gold-600">Our Story</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy dark:text-white mb-6">
              Born from a <span className="text-teal">Simple Idea</span>
            </h2>
            <div className="space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed">
              <p>
                We realized that parents across Sri Lanka were struggling with
                online tuition. Fake teachers, unclear payments, and zero
                visibility into their child's progress were common problems.
              </p>
              <p>
                <strong>Home Tuition</strong> was built to solve exactly that. We
                brought together verified teachers, live classes, recorded
                lectures, and a complete parent dashboard — all in one trusted
                platform.
              </p>
              <p>
                Today, we're proud to serve hundreds of students across the
                island — from Grade 1 to A/L, including government exams and
                skill courses.
              </p>
            </div>
          </div>

          {/* Right — Stats Visual */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { number: "500+", label: "Happy Students", icon: Users },
              { number: "50+", label: "Verified Teachers", icon: GraduationCap },
              { number: "100+", label: "Active Courses", icon: BookOpen },
              { number: "98%", label: "Success Rate", icon: Award },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  className="bg-gradient-to-br from-navy-50 to-white dark:from-navy-800 dark:to-navy-900 rounded-2xl p-6 border border-gray-200 dark:border-navy-700 hover:border-teal transition-all hover:shadow-lg group"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center mb-4 group-hover:bg-teal transition-colors">
                    <Icon size={22} className="text-teal group-hover:text-white" />
                  </div>
                  <p className="text-3xl font-bold text-navy dark:text-white mb-1">
                    {stat.number}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          OUR MISSION & VALUES — Glass Cards
          ============================================ */}
      <section className="py-24 px-4 bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-gold/20 border border-gold/40 rounded-full px-4 py-1.5 mb-4">
              <Target size={14} className="text-gold" />
              <span className="text-sm font-semibold text-gold">
                Our Mission & Values
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              What We Stand For
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Our mission is to make trusted, transparent, and high-quality
              online tuition accessible to every Sri Lankan student.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "Trust First",
                desc: "Every teacher is verified, every payment is protected, and every parent gets real-time updates.",
              },
              {
                icon: Heart,
                title: "Student-Focused",
                desc: "Our platform is designed around student success — with recorded classes, exams, and full LMS access.",
              },
              {
                icon: Users,
                title: "Parent Partnership",
                desc: "We keep parents informed at every step — attendance, marks, and video completion reports.",
              },
              {
                icon: Award,
                title: "Affordable Learning",
                desc: "Reasonable first-class fees, flexible monthly payments, and no hidden charges.",
              },
              {
                icon: BookOpen,
                title: "Complete LMS",
                desc: "Notes, past papers, model papers, and quizzes — all in one place for enrolled students.",
              },
              {
                icon: Bell,
                title: "Always Informed",
                desc: "Email and WhatsApp alerts for payments, absences, exams, and monthly meetings.",
              },
            ].map((value, i) => {
              const Icon = value.icon;
              return (
                <div
                  key={i}
                  className="group relative overflow-hidden rounded-2xl p-6 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 hover:border-teal transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-4 group-hover:bg-teal group-hover:scale-110 transition-all">
                    <Icon size={24} className="text-teal group-hover:text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {value.title}
                  </h3>
                  <p className="text-sm text-gray-300">{value.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          WHAT WE OFFER — Feature Grid
          ============================================ */}
      <section className="py-20 px-4 bg-white dark:bg-navy-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-navy dark:text-white mb-4">
              What We <span className="text-teal">Offer</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              From primary school to A/L — we cover everything Sri Lankan
              students need to succeed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Grade 1–5", desc: "Primary education with foundation building", icon: GraduationCap },
              { title: "Grade 6–9", desc: "Secondary education with subject mastery", icon: BookOpen },
              { title: "O/L (10–11)", desc: "Complete O/L preparation with past papers", icon: Award },
              { title: "A/L (12–13)", desc: "A/L courses in Science, Commerce, Arts, Tech", icon: Target },
              { title: "Government Exams", desc: "Grama Sevaka, Police, Army, and more", icon: ShieldCheck },
              { title: "Skill Courses", desc: "IT, Design, Marketing, and more", icon: Globe },
              { title: "Language Courses", desc: "English, Tamil, Sinhala, French", icon: Globe },
              { title: "Live Classes", desc: "Interactive Zoom sessions with teachers", icon: Video },
              { title: "Recorded Classes", desc: "Missed a class? Watch the recording anytime", icon: Clock },
            ].map((offer, i) => {
              const Icon = offer.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-navy-50 dark:bg-navy-800 border border-gray-200 dark:border-navy-700 hover:border-teal transition-all hover:shadow-lg group"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center mb-4 group-hover:bg-teal transition-colors">
                    <Icon size={22} className="text-teal group-hover:text-white" />
                  </div>
                  <h3 className="font-bold text-navy dark:text-white mb-2">
                    {offer.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {offer.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          TRUST HIGHLIGHTS
          ============================================ */}
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white dark:from-navy-800 dark:to-navy-900">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-navy dark:text-white mb-12">
            Why Parents <span className="text-teal">Trust Us</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: CheckCircle, title: "Verified Teachers", desc: "Every teacher is admin-verified and background-checked." },
              { icon: Bell, title: "Real-Time Alerts", desc: "Get WhatsApp and email alerts for every important event." },
              { icon: ShieldCheck, title: "Payment Protection", desc: "Only paid students get LMS and live class access." },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="bg-white dark:bg-navy-800 rounded-2xl p-6 border border-gray-200 dark:border-navy-700 shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="w-14 h-14 rounded-xl bg-teal/10 flex items-center justify-center mx-auto mb-4">
                    <Icon size={26} className="text-teal" />
                  </div>
                  <h3 className="font-bold text-navy dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          FINAL CTA
          ============================================ */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to <span className="text-gold">Start Learning?</span>
          </h2>
          <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
            Join hundreds of Sri Lankan students learning from the best teachers
            — from the comfort of home.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/courses" className="w-full sm:w-56">
              <Button
                variant="gold"
                className="w-full h-14 text-base px-6 flex items-center justify-center gap-2 shadow-xl shadow-gold/30"
              >
                Browse Courses <ArrowRight size={18} />
              </Button>
            </Link>
            <Link href="/contact" className="w-full sm:w-56">
              <Button
                variant="outline"
                className="w-full h-14 text-base px-6 flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-navy"
              >
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}