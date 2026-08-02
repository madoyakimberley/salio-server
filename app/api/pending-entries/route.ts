import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { pendingEntries, accounts } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const userId = await requireOwnUserId();
  const { amount, item, counterparty, balance, code, source, rawMessage } =
    await req.json();

  await db
    .insert(pendingEntries)
    .values({ userId, amount, item, counterparty, code, source, rawMessage });

  if (balance) {
    const [account] = await db
      .select()
      .from(accounts)
      .where(and(eq(accounts.userId, userId), eq(accounts.type, source)));
    if (account) {
      await db
        .update(accounts)
        .set({ balance })
        .where(and(eq(accounts.id, account.id), eq(accounts.userId, userId)));
    } else {
      await db.insert(accounts).values({ userId, type: source, balance });
    }
  }

  return NextResponse.json({ ok: true });
}
