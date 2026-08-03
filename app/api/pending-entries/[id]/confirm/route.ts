import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pendingEntries, budgetCategories } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireOwnUserId();
  const { id } = await params;
  const { categoryId } = await req.json();

  const [entry] = await db
    .select()
    .from(pendingEntries)
    .where(
      and(eq(pendingEntries.id, Number(id)), eq(pendingEntries.userId, userId)),
    );
  if (!entry) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [category] = await db
    .select()
    .from(budgetCategories)
    .where(
      and(
        eq(budgetCategories.id, categoryId),
        eq(budgetCategories.userId, userId),
      ),
    );
  if (!category)
    return NextResponse.json({ error: "Category not found" }, { status: 404 });

  await db
    .update(budgetCategories)
    .set({
      amountSpent: String(Number(category.amountSpent) + Number(entry.amount)),
    })
    .where(
      and(
        eq(budgetCategories.id, category.id),
        eq(budgetCategories.userId, userId),
      ),
    );

  await db
    .update(pendingEntries)
    .set({ categorized: true })
    .where(
      and(eq(pendingEntries.id, entry.id), eq(pendingEntries.userId, userId)),
    );

  return NextResponse.json({ ok: true });
}
