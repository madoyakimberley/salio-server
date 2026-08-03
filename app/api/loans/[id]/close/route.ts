import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { loans } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireOwnUserId();
  const { id } = await params;

  const [loan] = await db
    .select()
    .from(loans)
    .where(and(eq(loans.id, Number(id)), eq(loans.userId, userId)));
  if (!loan) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db
    .update(loans)
    .set({ status: "paid", amountRepaid: loan.amountBorrowed })
    .where(and(eq(loans.id, loan.id), eq(loans.userId, userId)));

  return NextResponse.json({ ok: true });
}
