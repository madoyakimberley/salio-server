// app/api/onboarding/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../db";
import {
  users,
  accounts,
  obligations,
  budgetCategories,
  loans,
} from "../../../db/schema";
import { eq } from "drizzle-orm";
import { getSession, refreshSession } from "../../../lib/auth";
import { onboardingSchema } from "../../../lib/validation";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const parsed = onboardingSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const {
      accounts: acctData,
      bills,
      emergency,
      loans: loanData,
      rewards,
    } = parsed.data;
    const userId = session.userId;

    // 1. Wallets — two rows in `accounts`
    await db.insert(accounts).values([
      { userId, type: "mpesa", balance: String(acctData.mpesaBalance) },
      { userId, type: "bank", balance: String(acctData.bankBalance) },
    ]);

    // 2. Bills — rows in `obligations`
    if (bills.length > 0) {
      await db.insert(obligations).values(
        bills.map((b) => ({
          userId,
          type: "bill" as const,
          name: b.name,
          amountOwed: String(b.amountOwed),
          dueDate: b.dueDate ? new Date(b.dueDate) : null,
        })),
      );
    }

    // 3. Emergency fund — one row in `budget_categories`
    await db.insert(budgetCategories).values({
      userId,
      type: "emergency",
      name: "Emergency Fund",
      amountAllocated: String(emergency.savedAmount),
      goalAmount: String(emergency.goalAmount),
    });

    // 4. Loans — rows in `loans`
    if (loanData.length > 0) {
      await db.insert(loans).values(
        loanData.map((l) => ({
          userId,
          name: l.lender,
          lender: l.lender,
          amountBorrowed: String(l.amountBorrowed),
          amountRepaid: String(l.amountRepaid),
          status: "active" as const,
        })),
      );
    }

    // 5. Outings + optional target goal — one or two rows in `budget_categories`
    const rewardRows = [
      {
        userId,
        type: "outing" as const,
        name: "Monthly Outings",
        amountAllocated: String(rewards.outingLimit),
      },
      ...(rewards.rewardName
        ? [
            {
              userId,
              type: "target_goal" as const,
              name: rewards.rewardName,
              amountAllocated: "0",
              goalAmount: String(rewards.rewardGoal ?? 0),
            },
          ]
        : []),
    ];
    await db.insert(budgetCategories).values(rewardRows);

    // 6. Flip the flag + re-sign the session
    await db
      .update(users)
      .set({ onboardingComplete: true })
      .where(eq(users.id, userId));

    await refreshSession(userId);

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error("Onboarding Database Error:", error);

    if (error.code === "ETIMEDOUT" || error.code === "ECONNRESET") {
      return NextResponse.json(
        {
          error:
            "Database connection timed out while saving onboarding data. Please check your DB connection pool.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { error: "Failed to complete onboarding." },
      { status: 500 },
    );
  }
}
