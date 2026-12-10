import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null, children: [] });
    }

    let children: Array<{ id: string; name: string; email: string; grade: string | null }> = [];
    if (user.role === "PARENT" && user.nic) {
      children = await prisma.user.findMany({
        where: { role: "STUDENT", parentNic: user.nic },
        select: { id: true, name: true, email: true, grade: true },
      });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        nic: user.nic,
        grade: user.grade,
        parentNic: user.parentNic,
      },
      children,
    });
  } catch (err) {
    console.error("GET /api/auth/session error:", err);
    return NextResponse.json({ authenticated: false, user: null, children: [] });
  }
}