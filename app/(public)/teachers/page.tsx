import { prisma } from "@/lib/prisma";
import { GraduationCap, Award, BookOpen, Users } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  const teachers = await prisma.teacher.findMany({
    where: { status: "VERIFIED" },
    include: { user: true, courses: true },
    orderBy: { user: { createdAt: "desc" } },
  });

  return (
    <div className="min-h-screen bg-white dark:bg-navy-900">
      {/* ============================================
          HERO SECTION
          ============================================ */}
      <section className="bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-teal rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-teal/20 border border-teal/40 rounded-full px-4 py-1.5 mb-6">
            <Award size={14} className="text-teal" />
            <span className="text-sm font-semibold text-teal">
              100% Admin-Verified Teachers
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Meet Our <span className="text-gold">Expert Teachers</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Learn from Sri Lanka's best educators — every teacher is verified,
            experienced, and committed to your success.
          </p>
        </div>
      </section>

      {/* ============================================
          TEACHERS GRID
          ============================================ */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          {teachers.length === 0 ? (
            <div className="text-center py-20">
              <GraduationCap size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-600 dark:text-gray-400 font-semibold">
                No teachers available yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teachers.map((teacher) => (
                <div
                  key={teacher.id}
                  className="group bg-white dark:bg-navy-800 rounded-2xl border border-gray-200 dark:border-navy-700 overflow-hidden hover:border-teal dark:hover:border-teal hover:shadow-xl transition-all duration-300"
                >
                  {/* Header with Gradient */}
                  <div className="h-24 bg-gradient-to-br from-navy-900 to-navy-700 relative">
                    <div className="absolute -bottom-10 left-6">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal to-teal-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl border-4 border-white dark:border-navy-800">
                        {teacher.user.name.charAt(0)}
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 pt-14">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-lg text-navy dark:text-white group-hover:text-teal transition-colors">
                          {teacher.user.name}
                        </h3>
                        <p className="text-xs text-teal flex items-center gap-1 mt-1">
                          <Award size={12} /> Verified Teacher
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                      {teacher.qualifications || "Qualified Educator"}
                    </p>

                    {teacher.bio && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
                        {teacher.bio}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-navy-700">
                      <div className="flex items-center gap-1.5 text-sm">
                        <BookOpen size={14} className="text-teal" />
                        <span className="font-semibold text-navy dark:text-white">
                          {teacher.courses.length} Course{teacher.courses.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <Link
                        href={`/courses?category=ALL`}
                        className="text-xs font-semibold text-teal hover:underline"
                      >
                        View Courses →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          CTA SECTION
          ============================================ */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Want to Join as a <span className="text-gold">Teacher?</span>
          </h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Apply to teach on Home Tuition. Our admin team will verify your
            credentials and get back to you.
          </p>
          <Link href="/contact">
            <button className="bg-gold text-navy px-8 py-3 rounded-lg font-bold hover:bg-gold-400 transition shadow-xl shadow-gold/30">
              Apply Now
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}