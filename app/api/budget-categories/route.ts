import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { budgetCategories } from "@/db/schema";
import { requireOwnUserId } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const userId = await requireOwnUserId();
  const { type, name, amountAllocated, goalAmount, month } = await req.json();
  await db
    .insert(budgetCategories)
    .values({ userId, type, name, amountAllocated, goalAmount, month });
  return NextResponse.json({ ok: true });
}
