import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Category, Medium } from "@/generated/prisma/enums";

const CATEGORIES: Category[] = [
  "PRIMARY",
  "SECONDARY",
  "OL",
  "AL",
  "GOVERNMENT",
  "LANGUAGES",
  "SKILLS",
];

const MEDIUMS: Medium[] = ["SINHALA", "TAMIL", "ENGLISH"];

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const categoryParam = searchParams.get("category");
    const mediumParam = searchParams.get("medium");
    const searchParam = searchParams.get("q")?.trim();

    const validCategory =
      categoryParam && CATEGORIES.includes(categoryParam as Category)
        ? (categoryParam as Category)
        : undefined;

    const validMedium =
      mediumParam && MEDIUMS.includes(mediumParam as Medium)
        ? (mediumParam as Medium)
        : undefined;

    const courses = await prisma.course.findMany({
      where: {
        ...(validCategory ? { category: validCategory } : {}),
        ...(validMedium ? { medium: validMedium } : {}),
        ...(searchParam
          ? {
              OR: [
                { title: { contains: searchParam, mode: "insensitive" } },
                { description: { contains: searchParam, mode: "insensitive" } },
              ],
            }
          : {}),
        teacher: { isVerified: true, isActive: true },
      },
      include: {
        teacher: {
          select: { id: true, name: true, qualifications: true, bio: true },
        },
        _count: {
          select: { enrollments: true, liveClasses: true, resources: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      categories: CATEGORIES,
      mediums: MEDIUMS,
      courses,
    });
  } catch (error) {
    console.error("GET /api/public/courses error:", error);
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

