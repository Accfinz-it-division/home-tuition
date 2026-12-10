import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, createUserSession } from "@/lib/auth";
import { Role } from "@/generated/prisma/client";

function calculateAge(dobString: string): number {
  const dob = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      role,
      nic,
      dob,
      grade,
      qualifications,
      bio,
      parentNic,
    } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "All required fields must be filled." }, { status: 400 });
    }

    const normalizedRole = String(role).toUpperCase();
    if (!["STUDENT", "PARENT", "TEACHER"].includes(normalizedRole)) {
      return NextResponse.json({ error: "Invalid registration role." }, { status: 403 });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    let parsedDob: Date | null = null;
    let cleanParentNic: string | null = null;

    if (normalizedRole === "STUDENT") {
      if (!dob) {
        return NextResponse.json({ error: "Date of Birth is required for students." }, { status: 400 });
      }
      parsedDob = new Date(dob);
      const age = calculateAge(dob);

      if (age < 18) {
        if (!parentNic || !String(parentNic).trim()) {
          return NextResponse.json(
            { error: "Students under 18 must provide a registered Parent/Guardian NIC." },
            { status: 400 }
          );
        }
        const parentExists = await prisma.user.findFirst({
          where: {
            role: Role.PARENT,
            nic: String(parentNic).trim(),
            isActive: true,
          },
        });
        if (!parentExists) {
          return NextResponse.json(
            { error: "No active Parent account found with that NIC. Ask your parent to register first." },
            { status: 400 }
          );
        }
        cleanParentNic = String(parentNic).trim();
      }
    }

    if ((normalizedRole === "PARENT" || normalizedRole === "TEACHER") && (!nic || !String(nic).trim())) {
      return NextResponse.json({ error: "Sri Lankan NIC is required for Parents and Teachers." }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        passwordHash: hashPassword(String(password)),
        role: normalizedRole as Role,
        nic: nic ? String(nic).trim() : null,
        dob: parsedDob,
        grade: grade ? String(grade).trim() : null,
        qualifications: qualifications ? String(qualifications).trim() : null,
        bio: bio ? String(bio).trim() : null,
        parentNic: cleanParentNic,
        isVerified: normalizedRole !== "TEACHER",
        isActive: true,
      },
    });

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
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}