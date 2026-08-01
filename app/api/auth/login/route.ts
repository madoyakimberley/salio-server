// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../db/index";
import { users } from "../../../../db/schema";
import { eq } from "drizzle-orm";
import { verifyValue, createSession } from "../../../../lib/auth";
import { loginSchema } from "../../../../lib/validation";

export async function POST(req: NextRequest) {
  const parsed = loginSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });

  const { email, password, passcode } = parsed.data;
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user)
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const validPassword = await verifyValue(password, user.passwordHash);
  const validPasscode = user.pinHash
    ? await verifyValue(passcode, user.pinHash)
    : false;
  if (!validPassword || !validPasscode)
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  await createSession(user.id, user.role, user.onboardingComplete);
  return NextResponse.json({ ok: true });
}
