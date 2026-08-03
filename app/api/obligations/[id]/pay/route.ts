import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { obligations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireOwnUserId();
  const { id } = await params;

  const [bill] = await db
    .select()
    .from(obligations)
    .where(and(eq(obligations.id, Number(id)), eq(obligations.userId, userId)));
  if (!bill) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db
    .update(obligations)
    .set({
      isPaid: true,
      amountPaid: bill.amountOwed,
      isLocked: false,
      lockedAmount: "0",
    })
    .where(and(eq(obligations.id, bill.id), eq(obligations.userId, userId)));

  return NextResponse.json({ ok: true });
}
