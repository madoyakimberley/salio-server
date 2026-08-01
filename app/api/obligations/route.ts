import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { obligations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function GET() {
  const userId = await requireOwnUserId();
  const rows = await db
    .select()
    .from(obligations)
    .where(eq(obligations.userId, userId));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const userId = await requireOwnUserId();
  const body = await req.json();
  await db.insert(obligations).values({ ...body, userId });
  return NextResponse.json({ ok: true });
}
