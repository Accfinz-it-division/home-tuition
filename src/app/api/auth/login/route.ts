import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createUserSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, role } = await req.json();

    if (!email || !password || !role) {
      return NextResponse.json({ error: "Email, password, and role are required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).toLowerCase().trim() },
    });

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: "Your account has been suspended by Admin." }, { status: 403 });
    }

    if (user.role !== String(role).toUpperCase()) {
      return NextResponse.json(
        { error: `This account is registered as ${user.role}, not ${String(role).toUpperCase()}.` },
        { status: 403 }
      );
    }

    await createUserSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      redirect: `/dashboard/${user.role.toLowerCase()}`,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}