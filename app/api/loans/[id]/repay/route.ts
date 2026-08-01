import { NextResponse } from "next/server";
import { db } from "@/db";
import { loans } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  const userId = await requireOwnUserId();
  const { amount } = await req.json();

  const [loan] = await db
    .select()
    .from(loans)
    .where(and(eq(loans.id, Number(params.id)), eq(loans.userId, userId)));
  if (!loan) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const newRepaid = Number(loan.amountRepaid) + Number(amount);
  const paidOff = newRepaid >= Number(loan.amountBorrowed);

  await db
    .update(loans)
    .set({
      amountRepaid: String(newRepaid),
      status: paidOff ? "paid" : "active",
    })
    .where(and(eq(loans.id, loan.id), eq(loans.userId, userId)));

  return NextResponse.json({ ok: true, paidOff });
}
