import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [verifiedTeachers, totalCourses, totalStudents] = await Promise.all([
      prisma.user.count({ where: { role: "TEACHER", isVerified: true, isActive: true } }),
      prisma.course.count({ where: { teacher: { isVerified: true, isActive: true } } }),
      prisma.user.count({ where: { role: "STUDENT", isActive: true } }),
    ]);

    return NextResponse.json({
      platform: {
        name: "Home Tuition",
        region: "Sri Lanka",
        supportEmail: "support@hometuition.lk",
        gateway: "PayHere (LKR)",
        vision:
          "Eliminating trust gaps in online tuition through Admin-verified educators, payment-gated LMS access, and real-time parent monitoring across attendance, marks, and fees.",
      },
      metrics: {
        verifiedTeachers,
        totalCourses,
        totalStudents,
      },
      faqs: [
        {
          id: "faq-1",
          question: "How does Home Tuition verify teachers?",
          answer:
            "Teachers register with their NIC, qualifications, and bio. Only accounts approved by Admin appear on /teachers and deliver courses.",
        },
        {
          id: "faq-2",
          question: "Why is Parent NIC required for students under 18?",
          answer:
            "When a student's date of birth indicates they are under 18, Parent NIC links child accountability so parents can monitor progress.",
        },
        {
          id: "faq-3",
          question: "When are Zoom links and LMS files unlocked?",
          answer:
            "As soon as the monthly fee payment for that course is marked PAID in PostgreSQL via PayHere or Admin manual verification.",
        },
        {
          id: "faq-4",
          question: "What can parents view in the Parent Dashboard?",
          answer:
            "Parents see their child's course-wise attendance records, exam marks, and tuition payment history.",
        },
      ],
    });
  } catch (error) {
    console.error("GET /api/public/about error:", error);
    return NextResponse.json({ error: "Failed to load about info" }, { status: 500 });
  }
}