import { NextResponse } from "next/server";
import { db } from "@/db";
import { accounts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function GET() {
  const userId = await requireOwnUserId();
  const rows = await db
    .select()
    .from(accounts)
    .where(eq(accounts.userId, userId));
  return NextResponse.json(rows);
}
