import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Category, Medium } from "@/generated/prisma/client";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { title, description, category, medium, monthlyFee, teacherId } = body;

  if (!title || !description || !category || !medium || !monthlyFee || !teacherId) {
    return NextResponse.json({ error: "All course fields are required." }, { status: 400 });
  }

  const course = await prisma.course.create({
    data: {
      title: String(title).trim(),
      description: String(description).trim(),
      category: category as Category,
      medium: medium as Medium,
      monthlyFee: Number(monthlyFee),
      teacherId: String(teacherId),
    },
  });

  return NextResponse.json({ success: true, course }, { status: 201 });
}