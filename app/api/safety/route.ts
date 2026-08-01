import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { budgetCategories, savingsLog } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const userId = await requireOwnUserId();
  const { action, categoryId, amount, name, targetAmount, label } =
    await req.json();

  if (action === "create") {
    await db.insert(budgetCategories).values({
      userId,
      type: "emergency",
      name,
      amountAllocated: "0",
      goalAmount: targetAmount,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "save") {
    const [fund] = await db
      .select()
      .from(budgetCategories)
      .where(
        and(
          eq(budgetCategories.id, categoryId),
          eq(budgetCategories.userId, userId),
        ),
      )
      .limit(1);
    if (!fund)
      return NextResponse.json({ error: "No fund set up" }, { status: 400 });

    await db
      .update(budgetCategories)
      .set({
        amountAllocated: String(Number(fund.amountAllocated) + Number(amount)),
      })
      .where(
        and(
          eq(budgetCategories.id, fund.id),
          eq(budgetCategories.userId, userId),
        ),
      );

    await db
      .insert(savingsLog)
      .values({
        userId,
        categoryId: fund.id,
        label: label ?? "Manual save",
        amount,
      });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
