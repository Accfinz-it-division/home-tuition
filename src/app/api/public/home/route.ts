import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [verifiedTeachersCount, activeCoursesCount, featuredCourses, trustHighlights, whyChooseUs] =
      await Promise.all([
        prisma.user.count({
          where: { role: "TEACHER", isVerified: true, isActive: true },
        }),
        prisma.course.count({
          where: { teacher: { isVerified: true, isActive: true } },
        }),
        prisma.course.findMany({
          where: { teacher: { isVerified: true, isActive: true } },
          include: {
            teacher: { select: { id: true, name: true, qualifications: true } },
          },
          take: 3,
          orderBy: { createdAt: "desc" },
        }),
        [
          {
            id: "trust-verified-teachers",
            badge: "Verified Teachers",
            title: "Admin-Verified Educators Only",
            description:
              "Every teacher profile, NIC, and qualification is reviewed by Admin before courses and students are assigned.",
          },
          {
            id: "trust-payment-gate",
            badge: "Payment Gate",
            title: "Fee-Gated Live Classes & LMS",
            description:
              "Zoom join links and study resources stay locked until monthly tuition is confirmed PAID in the database.",
          },
          {
            id: "trust-parent-alerts",
            badge: "Parent Alerts",
            title: "Real-Time Parent Visibility",
            description:
              "Parents monitor child attendance, exam marks, and payment status inside a dedicated Parent Dashboard.",
          },
        ],
        [
          {
            id: "why-4-roles",
            title: "4 Distinct Role Workflows",
            description:
              "Separate dashboards and strict route guards for Admin, Teacher, Student, and Parent.",
          },
          {
            id: "why-db-driven",
            title: "100% Database-Driven Records",
            description:
              "Courses, live classes, attendance, marks, and payments persist directly in PostgreSQL.",
          },
          {
            id: "why-lkr-payhere",
            title: "PayHere LKR Tuition Checkout",
            description:
              "Monthly fees update status to PAID immediately upon verification and unlock student learning.",
          },
        ],
      ]);

    return NextResponse.json({
      stats: {
        verifiedTeachersCount,
        activeCoursesCount,
        rolesCount: 4,
      },
      trustHighlights,
      whyChooseUs,
      featuredCourses,
    });
  } catch (error) {
    console.error("GET /api/public/home error:", error);
    return NextResponse.json({ error: "Failed to load home data" }, { status: 500 });
  }
}