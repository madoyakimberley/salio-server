import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { obligations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const userId = await requireOwnUserId();
  const body = await req.json();
  await db
    .update(obligations)
    .set(body)
    .where(
      and(
        eq(obligations.id, Number(params.id)),
        eq(obligations.userId, userId),
      ),
    );
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const userId = await requireOwnUserId();
  await db
    .delete(obligations)
    .where(
      and(
        eq(obligations.id, Number(params.id)),
        eq(obligations.userId, userId),
      ),
    );
  return NextResponse.json({ ok: true });
}
