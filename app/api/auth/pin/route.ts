import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireOwnUserId, hashValue, verifyValue } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const userId = await requireOwnUserId();
  const { currentPassword, newPin } = await req.json();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const valid = await verifyValue(currentPassword, user.passwordHash);
  if (!valid)
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });

  if (!/^\d{4,6}$/.test(newPin)) {
    return NextResponse.json(
      { error: "PIN must be 4–6 digits" },
      { status: 400 },
    );
  }

  const pinHash = await hashValue(newPin);
  await db.update(users).set({ pinHash }).where(eq(users.id, userId));
  return NextResponse.json({ ok: true });
}
