import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { loans } from "@/db/schema";
import { requireOwnUserId } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const userId = await requireOwnUserId();
  const { name, lender, amountBorrowed } = await req.json();
  await db
    .insert(loans)
    .values({ userId, name, lender, amountBorrowed, amountRepaid: "0" });
  return NextResponse.json({ ok: true });
}
