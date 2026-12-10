import "dotenv/config";
import crypto from "crypto";
import { PrismaClient, Role, Medium, Category, EnrollmentStatus, AttendanceStatus } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@hometuition.lk" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@hometuition.lk",
      passwordHash: hashPassword("Admin@1234"),
      role: Role.ADMIN,
      nic: "199012345678",
      isVerified: true,
      isActive: true,
    },
  });

  const teacher1 = await prisma.user.upsert({
    where: { email: "kavitha@hometuition.lk" },
    update: {},
    create: {
      name: "Kavitha Perera",
      email: "kavitha@hometuition.lk",
      passwordHash: hashPassword("Teacher@1234"),
      role: Role.TEACHER,
      nic: "199256781234",
      qualifications: "B.Sc. (Hons) Mathematics, University of Colombo",
      bio: "10+ years teaching G.C.E. O/L & A/L Combined Maths in English and Sinhala mediums.",
      isVerified: true,
      isActive: true,
    },
  });

  const teacher2 = await prisma.user.upsert({
    where: { email: "arjun@hometuition.lk" },
    update: {},
    create: {
      name: "Arjun Sivakumar",
      email: "arjun@hometuition.lk",
      passwordHash: hashPassword("Teacher@1234"),
      role: Role.TEACHER,
      nic: "199488776655",
      qualifications: "B.Sc. in Information Technology, University of Moratuwa",
      bio: "Specialist in ICT, programming fundamentals, and digital skills for Sri Lankan students.",
      isVerified: true,
      isActive: true,
    },
  });

  const parent = await prisma.user.upsert({
    where: { email: "parent@hometuition.lk" },
    update: {},
    create: {
      name: "Nimal Fernando",
      email: "parent@hometuition.lk",
      passwordHash: hashPassword("Parent@1234"),
      role: Role.PARENT,
      nic: "198045678912",
      isVerified: true,
      isActive: true,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student@hometuition.lk" },
    update: {},
    create: {
      name: "Tharushi Fernando",
      email: "student@hometuition.lk",
      passwordHash: hashPassword("Student@1234"),
      role: Role.STUDENT,
      dob: new Date("2011-05-14"),
      grade: "Grade 10",
      parentNic: "198045678912",
      isVerified: true,
      isActive: true,
    },
  });

  const course1 = await prisma.course.upsert({
    where: { id: "course-ol-maths-en" },
    update: {},
    create: {
      id: "course-ol-maths-en",
      title: "G.C.E. O/L Mathematics Mastery",
      description: "Complete syllabus coverage, weekly past paper practice, and live doubt clearing.",
      category: Category.OL,
      medium: Medium.ENGLISH,
      monthlyFee: 3500,
      teacherId: teacher1.id,
    },
  });

  const course2 = await prisma.course.upsert({
    where: { id: "course-skills-web-en" },
    update: {},
    create: {
      id: "course-skills-web-en",
      title: "Modern Web & Coding Foundations",
      description: "Hands-on HTML, CSS, JavaScript, and problem solving for students.",
      category: Category.SKILLS,
      medium: Medium.ENGLISH,
      monthlyFee: 4500,
      teacherId: teacher2.id,
    },
  });

  await prisma.enrollment.upsert({
    where: { studentId_courseId: { studentId: student.id, courseId: course1.id } },
    update: {},
    create: {
      studentId: student.id,
      courseId: course1.id,
      status: EnrollmentStatus.APPROVED,
    },
  });

  await prisma.payment.upsert({
    where: { orderId: "HT-SEED-001" },
    update: {},
    create: {
      studentId: student.id,
      courseId: course1.id,
      month: "2026-12",
      amount: 3500,
      status: "PAID",
      orderId: "HT-SEED-001",
      verifiedBy: admin.id,
      paidAt: new Date(),
    },
  });

  await prisma.attendance.create({
    data: {
      studentId: student.id,
      courseId: course1.id,
      date: new Date(),
      status: AttendanceStatus.PRESENT,
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });