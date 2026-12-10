import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const teachers = await prisma.user.findMany({
      where: {
        role: "TEACHER",
        isVerified: true,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        qualifications: true,
        bio: true,
        coursesTaught: {
          select: {
            id: true,
            title: true,
            category: true,
            medium: true,
            monthlyFee: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ teachers });
  } catch (error) {
    console.error("GET /api/public/teachers error:", error);
    return NextResponse.json({ error: "Failed to fetch verified teachers" }, { status: 500 });
  }
}