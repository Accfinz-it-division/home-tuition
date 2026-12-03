import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  BookOpen,
  GraduationCap,
  School,
  Globe,
  Shield,
  Zap,
  Search,
  Award,
  TrendingUp,
  ArrowRight, // ✅ Add this
} from "lucide-react";
import { Button } from "@/components/ui/button";


export const dynamic = "force-dynamic";

// Category definitions
const categories = [
  { key: "PRIMARY", label: "Primary (1-5)", icon: School, color: "from-teal to-teal-600" },
  { key: "SECONDARY", label: "Secondary (6-9)", icon: BookOpen, color: "from-teal to-teal-600" },
  { key: "OL", label: "O/L (10-11)", icon: GraduationCap, color: "from-teal to-teal-600" },
  { key: "AL", label: "A/L (12-13)", icon: Award, color: "from-teal to-teal-600" },
  { key: "LANGUAGE", label: "Languages", icon: Globe, color: "from-teal to-teal-600" },
  { key: "GOV_EXAM", label: "Gov Exams", icon: Shield, color: "from-teal to-teal-600" },
  { key: "SKILL", label: "Skill Courses", icon: Zap, color: "from-teal to-teal-600" },
];

const mediumLabels: Record<string, string> = {
  SINHALA: "Sinhala",
  TAMIL: "Tamil",
  ENGLISH: "English",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; medium?: string }>;
}) {
  const { category, medium } = await searchParams;
  const selectedCategory = (category?.toUpperCase() || "PRIMARY") as any;
  const selectedMedium = medium?.toUpperCase() || "";

  // Fetch courses for selected category
  const courses = await prisma.course.findMany({
  where: {
    // ✅ Only filter if category is a valid enum
    ...(selectedCategory !== "ALL" && { category: selectedCategory as any }),
    ...(selectedMedium && { medium: selectedMedium as any }),
  },
  include: { teacher: { include: { user: true } } },
  orderBy: [{ subject: "asc" }, { grade: "asc" }],
});

  // Group by Subject (Optional: if you want to show by subject)
  const groupedBySubject: Record<string, typeof courses> = {};
  courses.forEach((course) => {
    const subject = course.subject || "General";
    if (!groupedBySubject[subject]) groupedBySubject[subject] = [];
    groupedBySubject[subject].push(course);
  });

  return (
    <div className="min-h-screen bg-white dark:bg-navy-900">
      {/* ============================================
          HERO SECTION
          ============================================ */}
      <section className="bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Our <span className="text-gold">Courses</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Explore live online tuition for Grade 1-13, O/L, A/L, Languages, Government Exams, and Skill Courses.
          </p>
        </div>
      </section>

      {/* ============================================
          CATEGORY TABS & MEDIUM FILTER
          ============================================ */}
      <section className="bg-white dark:bg-navy-900 border-b border-gray-200 dark:border-navy-700 sticky top-16 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max pb-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.key;
              return (
                <Link
                  key={cat.key}
                  href={`/courses?category=${cat.key}`}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? `bg-teal text-white shadow-lg shadow-teal/20`
                      : "bg-gray-100 dark:bg-navy-800 text-navy dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-navy-700"
                  }`}
                >
                  <Icon size={16} />
                  {cat.label}
                </Link>
              );
            })}
          </div>

          {/* Medium Filter */}
          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Medium:</span>
            <Link
              href={`/courses?category=${selectedCategory}`}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                !selectedMedium
                  ? "bg-navy text-white"
                  : "bg-gray-100 dark:bg-navy-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
              }`}
            >
              All
            </Link>
            {Object.entries(mediumLabels).map(([key, label]) => (
              <Link
                key={key}
                href={`/courses?category=${selectedCategory}&medium=${key}`}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  selectedMedium === key
                    ? "bg-teal text-white shadow-md shadow-teal/20"
                    : "bg-gray-100 dark:bg-navy-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          COURSES GRID
          ============================================ */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {courses.length === 0 ? (
            <div className="text-center py-20">
              <Search size={64} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-bold text-navy dark:text-white mb-2">No courses found</h3>
              <p className="text-gray-600 dark:text-gray-400 font-semibold">
                Try selecting a different category or medium.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(groupedBySubject).map(([subject, subjectCourses]) => (
                <div key={subject}>
                  {/* Subject Header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-8 w-1.5 bg-teal rounded-full" />
                    <h2 className="text-2xl font-bold text-navy dark:text-white">
                      {subject} <span className="text-sm font-normal text-gray-500">({subjectCourses.length})</span>
                    </h2>
                  </div>

                  {/* Course Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjectCourses.map((course) => (
                      <Link
                        key={course.id}
                        href={`/courses/${course.id}`}
                        className="group rounded-2xl border border-gray-200 dark:border-navy-700 overflow-hidden hover:shadow-xl hover:border-teal dark:hover:border-teal transition-all bg-white dark:bg-navy-800 flex flex-col"
                      >
                        {/* Course Header */}
                        <div className="h-32 bg-gradient-to-br from-navy-900 to-navy-800 flex items-center justify-center relative">
                          <BookOpen className="text-white opacity-20 group-hover:scale-110 transition-transform" size={56} />
                          <div className="absolute top-3 left-3 flex gap-2">
                            {course.medium && (
                              <span className="text-[10px] font-bold uppercase bg-white/20 backdrop-blur text-white px-2.5 py-1 rounded-md">
                                {mediumLabels[course.medium]}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Course Body */}
                        <div className="p-6 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 mb-3">
                            {course.grade && (
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-teal/10 text-teal px-2.5 py-1 rounded-md">
                                Grade {course.grade}
                              </span>
                            )}
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-navy-700 text-gray-600 dark:text-gray-300 px-2.5 py-1 rounded-md">
                              {course.category}
                            </span>
                          </div>

                          <h3 className="font-bold text-lg text-navy dark:text-white mb-2 line-clamp-2 group-hover:text-teal transition-colors">
                            {course.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2 flex-1">
                            {course.description}
                          </p>

                          {/* Footer — Price & Action */}
                          <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-navy-700 mt-auto">
                            <div>
                              <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider mb-0.5">First Class</p>
                              <p className="font-bold text-teal text-lg">Rs. {course.firstFee.toString()}</p>
                            </div>
                            <div className="flex items-center gap-1 text-sm font-semibold text-navy dark:text-white group-hover:text-teal">
                              View Course <ArrowRight size={16} />
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}