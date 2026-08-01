// app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../db/index";
import { users } from "../../../../db/schema";
import { eq } from "drizzle-orm";
import { hashValue, createSession } from "../../../../lib/auth";
import { signupSchema } from "../../../../lib/validation";

export async function POST(req: NextRequest) {
  try {
    const parsed = signupSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { email, name, password, passcode, theme } = parsed.data;

    // 1. Query existing user
    const existing = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existing) {
      return NextResponse.json(
        { error: "Could not create account" },
        { status: 409 },
      );
    }

    // 2. Insert new user
    const [created] = await db.insert(users).values({
      email,
      name,
      passwordHash: await hashValue(password),
      pinHash: await hashValue(passcode),
      theme,
    });

    // 3. Create session
    await createSession(created.insertId as number, "user", false);
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("Signup Database Error:", error);

    // Handle connection timeout gracefully
    if (error.code === "ETIMEDOUT" || error.code === "ECONNREFUSED") {
      return NextResponse.json(
        {
          error:
            "Database connection timed out. Please check your DB server and credentials.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error during signup." },
      { status: 500 },
    );
  }
}
