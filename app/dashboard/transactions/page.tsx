import { db } from "@/db";
import {
  pendingEntries,
  budgetCategories,
  users,
  accounts,
  savingsLog,
} from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";
import { formatKES } from "@/lib/format";
import { iconForCategory } from "@/lib/icons";
import { AppShell } from "@/Components/AppShell";
import TransactionReview from "@/Components/TransactionReview";
import ManualMessageEntry from "@/Components/ManualMessageEntry";

function suggestCategory(counterparty: string | null): string {
  const n = (counterparty ?? "").toLowerCase();
  if (n.includes("java") || n.includes("cafe") || n.includes("restaurant"))
    return "Food & Drinks";
  if (n.includes("bolt") || n.includes("uber") || n.includes("matatu"))
    return "Transport";
  if (n.includes("kplc") || n.includes("wifi") || n.includes("water"))
    return "Bills";
  return "Uncategorized";
}

export default async function TransactionsPage() {
  const userId = await requireOwnUserId();
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });

  const pending = await db
    .select()
    .from(pendingEntries)
    .where(
      and(
        eq(pendingEntries.userId, userId),
        eq(pendingEntries.categorized, false),
      ),
    )
    .orderBy(desc(pendingEntries.capturedAt));

  const lastConfirmed = await db
    .select()
    .from(pendingEntries)
    .where(
      and(
        eq(pendingEntries.userId, userId),
        eq(pendingEntries.categorized, true),
      ),
    )
    .orderBy(desc(pendingEntries.capturedAt))
    .limit(1);

  const walletAccounts = await db
    .select()
    .from(accounts)
    .where(eq(accounts.userId, userId));
  const categories = await db
    .select()
    .from(budgetCategories)
    .where(eq(budgetCategories.userId, userId));

  return (
    <AppShell
      userName={user?.name ?? "Student"}
      notificationCount={pending.length}
    >
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="text-2xl font-display">Transactions</h1>
          <p className="text-on-surface-variant text-sm">
            Review what came in and confirm where it goes.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {walletAccounts.length === 0 ? (
            <div className="sm:col-span-2 rounded-bubble bg-surface-container p-4 text-sm text-on-surface-variant">
              No wallet balance on file yet — it fills in once you confirm a
              message that includes one.
            </div>
          ) : (
            walletAccounts.map((a) => (
              <div
                key={a.id}
                className="rounded-bubble bg-surface-container-lowest cloud-card p-4"
              >
                <div className="text-xs uppercase text-on-surface-variant">
                  {a.type} balance
                </div>
                <div className="text-xl font-mono">
                  {formatKES(Number(a.balance))}
                </div>
              </div>
            ))
          )}
        </div>

        {lastConfirmed[0]?.item && (
          <div className="rounded-bubble bg-secondary-container text-on-secondary-container p-4 text-sm">
            Last bought:{" "}
            <span className="font-semibold">{lastConfirmed[0].item}</span> —{" "}
            {formatKES(Number(lastConfirmed[0].amount))}
          </div>
        )}

        <ManualMessageEntry />

        {pending.length === 0 ? (
          <div className="rounded-bubble bg-surface-container-lowest cloud-card p-8 text-center text-on-surface-variant text-sm">
            No new activity — nothing waiting for review.
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((entry) => {
              const suggested = suggestCategory(entry.counterparty);
              const Icon = iconForCategory(suggested);
              return (
                <div
                  key={entry.id}
                  className="rounded-bubble bg-surface-container-lowest cloud-card p-5"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-3">
                    <Icon size={14} /> New Activity Detected
                  </div>
                  {entry.item && (
                    <div className="text-sm font-medium mb-1">{entry.item}</div>
                  )}
                  {entry.rawMessage && (
                    <div className="rounded-bubble bg-surface-container p-3 text-xs text-on-surface-variant mb-3">
                      {entry.rawMessage}
                    </div>
                  )}
                  <TransactionReview
                    entry={entry}
                    categories={categories}
                    suggested={suggested}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
