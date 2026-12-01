import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional().nullable().or(z.literal("")), // phone lenient
  nic: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(""))
    .refine(
      (val) => !val || /^(\d{9}[VvXx]|\d{12})$/.test(val),
      "Invalid NIC (12 digits or 9 digits + V/X)"
    ),
  dob: z.string().optional().nullable().or(z.literal("")),
  password: z.string().min(6, "Min 6 characters"),
  role: z.enum(["STUDENT", "PARENT", "TEACHER"]),
  parentNic: z.string().optional().nullable(),
  grade: z.string().optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});