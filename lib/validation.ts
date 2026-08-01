import { z } from "zod";

const SUSPICIOUS_PATTERN =
  /(<script|javascript:|onerror=|onload=|;--|\/\*|\*\/|xp_cmdshell|drop\s+table|union\s+select|insert\s+into|delete\s+from)/i;

const safeString = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((v) => !SUSPICIOUS_PATTERN.test(v), {
      message: "Invalid characters detected",
    });

export const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  name: safeString(100),
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/\d/)
    .regex(/[^A-Za-z0-9]/),
  passcode: z.string().regex(/^\d{4,6}$/, "Passcode must be 4-6 digits"),
  theme: z.enum(["light", "dark"]),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(72),
  passcode: z.string().regex(/^\d{4,6}$/),
});

export const smsSchema = z.object({ message: safeString(500) });

export const onboardingSchema = z.object({
  accounts: z.object({
    mpesaBalance: z.number().min(0),
    bankBalance: z.number().min(0),
  }),
  bills: z.array(
    z.object({
      name: z.string().min(1).max(100),
      amountOwed: z.number().min(0),
      dueDate: z.string().optional().default(""),
    }),
  ),
  emergency: z.object({
    goalAmount: z.number().min(0),
    savedAmount: z.number().min(0),
  }),
  loans: z.array(
    z.object({
      lender: z.string().min(1).max(100),
      amountBorrowed: z.number().min(0),
      amountRepaid: z.number().min(0),
    }),
  ),
  rewards: z.object({
    outingLimit: z.number().min(0),
    rewardName: z.string().max(100).nullable(),
    rewardGoal: z.number().min(0).nullable(),
  }),
});
