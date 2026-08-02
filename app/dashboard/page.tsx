// app/dashboard/page.tsx
import { and, eq } from "drizzle-orm";
import {
  Smartphone,
  Landmark,
  ShieldCheck,
  AlertTriangle,
  HandCoins,
} from "lucide-react";
import Link from "next/link";
import { db } from "../../db";
import {
  accounts,
  budgetCategories,
  obligations,
  pendingEntries,
  loans,
  users,
} from "../../db/schema";
import { requireOwnUserId } from "../../lib/auth";
import { AppShell } from "../../Components/AppShell";
import {
  formatKES,
  daysUntil,
  daysLeftInMonth,
  relativeDay,
} from "../../lib/format";
import { buildSavingsInsight } from "../../lib/insights";
import { calculateOwedWithInterest } from "../../lib/loanInterest";

// Always fetch fresh balances/bills — this page is per-user financial state,
// never something to statically cache.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // RBAC: never trust a client-supplied id. requireOwnUserId() reads the
  // signed session cookie (see lib/auth.ts) and every query below is scoped
  // to that id, so a user can only ever see their own rows. Middleware has
  // already handled "must be logged in" + "must have finished onboarding"
  // before this component even runs.
  const userId = await requireOwnUserId();

  const [userRows, acctRows, unpaidBills, budgetRows, pendingRows, loanRows] =
    await Promise.all([
      db.select().from(users).where(eq(users.id, userId)).limit(1),
      db.select().from(accounts).where(eq(accounts.userId, userId)),
      db
        .select()
        .from(obligations)
        .where(
          and(
            eq(obligations.userId, userId),
            eq(obligations.type, "bill"),
            eq(obligations.isPaid, false),
          ),
        ),
      db
        .select()
        .from(budgetCategories)
        .where(eq(budgetCategories.userId, userId)),
      db
        .select()
        .from(pendingEntries)
        .where(
          and(
            eq(pendingEntries.userId, userId),
            eq(pendingEntries.categorized, false),
          ),
        )
        .limit(3),
      db
        .select()
        .from(loans)
        .where(and(eq(loans.userId, userId), eq(loans.status, "active"))),
    ]);

  const user = userRows[0];
  const firstName = (user?.name ?? "there").trim().split(" ")[0] || "there";

  const mpesa = acctRows.find((a) => a.type === "mpesa");
  const bank = acctRows.find((a) => a.type === "bank");
  const mpesaBalance = Number(mpesa?.balance ?? 0);
  const bankBalance = Number(bank?.balance ?? 0);
  const totalBalance = mpesaBalance + bankBalance;

  const unpaidBillsTotal = unpaidBills.reduce(
    (sum, o) => sum + (Number(o.amountOwed) - Number(o.amountPaid ?? 0)),
    0,
  );
  // Safe-to-Spend currently walls off money already owed on unpaid bills.
  // Clamped to a minimum of 0 so UI components never break if liabilities exceed cash.
  const safeToSpend = Math.max(totalBalance - unpaidBillsTotal, 0);

  const nextBill = [...unpaidBills].sort((a, b) => {
    const at = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const bt = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return at - bt;
  })[0];
  const nextBillDays = nextBill?.dueDate ? daysUntil(nextBill.dueDate) : null;
  const showUrgentNotice =
    nextBill !== undefined && nextBillDays !== null && nextBillDays <= 3;

  const emergency = budgetRows.find((b) => b.type === "emergency");
  const outing = budgetRows.find((b) => b.type === "outing");
  const targetGoal = budgetRows.find((b) => b.type === "target_goal");

  const emergencyAllocated = Number(emergency?.amountAllocated ?? 0);
  const emergencyGoal = Number(emergency?.goalAmount ?? 0);
  const emergencyFullyCushioned =
    emergencyGoal > 0 && emergencyAllocated >= emergencyGoal;

  const outingLimit = Number(outing?.amountAllocated ?? 0);
  const outingSpent = Number(outing?.amountSpent ?? 0);
  const outingPct =
    outingLimit > 0 ? Math.min((outingSpent / outingLimit) * 100, 100) : 0;
  const outingRemaining = Math.max(outingLimit - outingSpent, 0);

  const goalAllocated = Number(targetGoal?.amountAllocated ?? 0);
  const goalTarget = Number(targetGoal?.goalAmount ?? 0);
  const goalPct =
    goalTarget > 0 ? Math.min((goalAllocated / goalTarget) * 100, 100) : 0;

  // Loans snapshot — owed figure includes accrued interest, same calculation
  // the Loans page uses, so the two numbers never disagree.
  const loanTotals = loanRows.reduce(
    (acc, l) => {
      const { owedNow } = calculateOwedWithInterest(
        Number(l.amountBorrowed),
        Number(l.amountRepaid),
        Number(l.interestRate),
        l.createdAt ?? new Date(),
      );
      return { owedNow: acc.owedNow + owedNow, count: acc.count + 1 };
    },
    { owedNow: 0, count: 0 },
  );

  return (
    <AppShell
      userName={user?.name ?? "there"}
      notificationCount={showUrgentNotice ? 1 : 0}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        {/* Balance hero */}
        <section className="cloud-card elevate-sticker rounded-lg bg-gradient-to-br from-primary-container to-secondary-container px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-on-primary-container/80">
                Financial Reality Check
              </p>
              <p className="mt-1 text-sm text-on-primary-container/70">
                Total Combined Balance
              </p>
              <p className="mt-2 font-display text-3xl font-semibold text-on-primary-container md:text-4xl">
                {formatKES(totalBalance)}
              </p>
            </div>
            <div className="rounded-md bg-surface-bright/80 px-5 py-4 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Safe-to-Spend
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-tertiary">
                {formatKES(safeToSpend)}
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                after bills &amp; goal targets are kept safe
              </p>
            </div>
          </div>
        </section>

        {/* Urgent priority notice */}
        {showUrgentNotice && nextBill && (
          <section className="elevate-sticker flex flex-col gap-3 rounded-md border border-error/20 bg-error-container/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-error" />
              <div>
                <p className="text-sm font-semibold text-on-error-container">
                  Urgent Priority Notice
                </p>
                <p className="text-sm text-on-error-container/90">
                  {nextBill.name} due in {nextBillDays}{" "}
                  {nextBillDays === 1 ? "day" : "days"} —{" "}
                  {formatKES(
                    Number(nextBill.amountOwed) -
                      Number(nextBill.amountPaid ?? 0),
                  )}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/bills"
              className="jelly-button shrink-0 self-start rounded-pill bg-primary px-4 py-2 text-xs font-semibold text-on-primary sm:self-auto"
            >
              Quick Pay →
            </Link>
          </section>
        )}

        {/* Uncategorized transactions */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              Need a Home?
            </h2>
            <Link
              href="/dashboard/transactions"
              className="text-xs font-medium text-primary hover:underline"
            >
              {pendingRows.length} Uncategorized{" "}
              {pendingRows.length === 1 ? "Entry" : "Entries"} →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => {
              const entry = pendingRows[i];
              if (!entry) {
                return (
                  <div
                    key={i}
                    className="inner-sunken flex h-28 items-center justify-center rounded-md border border-dashed border-outline-variant text-xs text-on-surface-variant"
                  >
                    Waiting for sync…
                  </div>
                );
              }
              return (
                <div
                  key={entry.id}
                  className="cloud-card rounded-md bg-surface-container-lowest px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-surface-container-high p-1.5">
                      {entry.source === "mpesa" ? (
                        <Smartphone size={14} />
                      ) : (
                        <Landmark size={14} />
                      )}
                    </span>
                    <span className="font-display text-sm font-semibold">
                      {formatKES(Number(entry.amount))}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-on-surface-variant">
                    {relativeDay(entry.capturedAt ?? new Date())}
                  </p>
                  <p className="text-sm">
                    {entry.item
                      ? entry.item
                      : entry.counterparty
                        ? `paid to ${entry.counterparty}`
                        : "Uncategorized transaction"}
                  </p>
                  <div className="mt-2 flex gap-1.5">
                    {["Need", "Want", "Outing"].map((tag) => (
                      <Link
                        key={tag}
                        href="/dashboard/transactions"
                        className="rounded-full border border-outline-variant px-2 py-0.5 text-[10px] text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Wallet matrix */}
        <section>
          <h2 className="mb-3 font-display text-base font-semibold">
            Wallet Matrix
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="cloud-card flex items-center justify-between rounded-md bg-tertiary px-5 py-5 text-on-tertiary">
              <div>
                <p className="text-sm font-medium opacity-90">M-Pesa Wallet</p>
                <p className="mt-1 font-display text-xl font-bold">
                  {formatKES(mpesaBalance)}
                </p>
                <span className="mt-2 inline-block rounded-full bg-on-tertiary/15 px-2 py-0.5 text-[10px] font-medium">
                  Active Sync
                </span>
              </div>
              <Smartphone size={28} className="opacity-80" />
            </div>
            <div className="cloud-card flex items-center justify-between rounded-md bg-on-primary-container px-5 py-5 text-primary-container">
              <div>
                <p className="text-sm font-medium opacity-90">Bank Wallet</p>
                <p className="mt-1 font-display text-xl font-bold">
                  {formatKES(bankBalance)}
                </p>
                <span className="mt-2 inline-block rounded-full bg-primary-container/15 px-2 py-0.5 text-[10px] font-medium">
                  Verified
                </span>
              </div>
              <Landmark size={28} className="opacity-80" />
            </div>
          </div>
        </section>

        {/* Loans snapshot */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Loans</h2>
            <Link
              href="/dashboard/loans"
              className="text-xs font-medium text-primary hover:underline"
            >
              Manage Loans →
            </Link>
          </div>
          {loanTotals.count === 0 ? (
            <div className="cloud-card rounded-md bg-surface-container-lowest px-5 py-4 text-sm text-on-surface-variant">
              No active loans — nothing owed right now.
            </div>
          ) : (
            <div className="cloud-card flex items-center justify-between rounded-md bg-secondary-container px-5 py-5 text-on-secondary-container">
              <div>
                <p className="text-sm font-medium opacity-90">
                  {loanTotals.count} active{" "}
                  {loanTotals.count === 1 ? "loan" : "loans"}
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  {formatKES(loanTotals.owedNow)}
                </p>
                <p className="mt-1 text-[11px] opacity-80">
                  total owed, including accrued interest
                </p>
              </div>
              <HandCoins size={28} className="opacity-80" />
            </div>
          )}
        </section>

        {/* Dreams & Safety */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              Dreams &amp; Safety
            </h2>
            <Link
              href="/dashboard/budgets"
              className="text-xs font-medium text-primary hover:underline"
            >
              Manage Budgets →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Outing budget */}
            <div className="cloud-card rounded-md bg-surface-container-lowest px-4 py-4">
              <p className="text-xs font-medium text-on-surface-variant">
                Monthly Allowance
              </p>
              <p className="text-sm font-semibold">Outing Budget</p>
              <p className="mt-2 font-display text-lg font-bold text-tertiary">
                {formatKES(outingRemaining)}
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${outingPct}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-on-surface-variant">
                of {formatKES(outingLimit)} · {daysLeftInMonth()} days left this
                month
              </p>
            </div>

            {/* Target goal */}
            <div className="cloud-card flex flex-col items-center justify-center rounded-md bg-surface-container-lowest px-4 py-4 text-center">
              <p className="text-xs font-medium text-on-surface-variant">
                {targetGoal ? targetGoal.name : "Savings Goal"}
              </p>
              <div
                className="mt-2 flex h-20 w-20 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(var(--primary) ${
                    goalPct * 3.6
                  }deg, var(--surface-container-high) 0deg)`,
                }}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-lowest text-sm font-semibold">
                  {Math.round(goalPct)}%
                </div>
              </div>
              <p className="mt-2 text-[11px] text-on-surface-variant">
                {formatKES(goalAllocated)} / {formatKES(goalTarget)}
              </p>
            </div>

            {/* Emergency fund */}
            <div className="cloud-card rounded-md bg-primary-container px-4 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-on-primary-container" />
                <p className="text-xs font-medium text-on-primary-container">
                  Your safety cushion
                </p>
              </div>
              <p className="mt-1 text-sm font-semibold text-on-primary-container">
                Emergency Pad
              </p>
              <p className="mt-2 font-display text-lg font-bold text-on-primary-container">
                {formatKES(emergencyAllocated)}
              </p>
              <p className="mt-1 text-[11px] text-on-primary-container/80">
                {emergencyFullyCushioned
                  ? "Fully Cushioned"
                  : `Goal: ${formatKES(emergencyGoal)}`}
              </p>
            </div>
          </div>
        </section>

        {/* Insight card — tiered on savings-goal progress, name + real numbers */}
        <section className="cloud-card rounded-md border border-outline-variant bg-surface-container-lowest px-5 py-4">
          <p className="text-sm text-on-surface-variant">
            {buildSavingsInsight({
              firstName,
              goalName: targetGoal?.name ?? null,
              goalTarget,
              goalAllocated,
              goalPct,
            })}
          </p>
        </section>
      </div>
    </AppShell>
  );
}
