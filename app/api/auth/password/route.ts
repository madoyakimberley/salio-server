import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireOwnUserId, hashValue, verifyValue } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const userId = await requireOwnUserId();
  const { currentPassword, newPassword } = await req.json();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const valid = await verifyValue(currentPassword, user.passwordHash);
  if (!valid)
    return NextResponse.json(
      { error: "Incorrect current password" },
      { status: 401 },
    );

  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 },
    );
  }

  const passwordHash = await hashValue(newPassword);
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  return NextResponse.json({ ok: true });
}
