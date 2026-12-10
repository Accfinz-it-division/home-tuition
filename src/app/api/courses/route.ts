import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            qualifications: true,
            isVerified: true,
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    return NextResponse.json({ courses });
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return NextResponse.json(
      { error: "Failed to load courses from database" },
      { status: 500 }
    );
  }
}
