import { NextResponse } from "next/server";
import { db } from "@/db";
import { budgetCategories } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  const userId = await requireOwnUserId();
  const { amount } = await req.json();

  const [cat] = await db
    .select()
    .from(budgetCategories)
    .where(
      and(
        eq(budgetCategories.id, Number(params.id)),
        eq(budgetCategories.userId, userId),
      ),
    );
  if (!cat) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db
    .update(budgetCategories)
    .set({ amountSpent: String(Number(cat.amountSpent) + Number(amount)) })
    .where(
      and(eq(budgetCategories.id, cat.id), eq(budgetCategories.userId, userId)),
    );

  return NextResponse.json({ ok: true });
}
