import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "home-tuition-super-secret-jwt-key-2026"
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/dashboard")) {
    return NextResponse.next();
  }

  const token = req.cookies.get("ht_session")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    const rawRole = typeof payload.role === "string" ? payload.role.toLowerCase() : "";

    if (!["admin", "teacher", "student", "parent"].includes(rawRole)) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (!pathname.startsWith(`/dashboard/${rawRole}`)) {
      return NextResponse.redirect(new URL(`/dashboard/${rawRole}`, req.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};