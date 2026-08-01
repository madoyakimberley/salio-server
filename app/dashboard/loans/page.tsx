import { db } from "@/db";
import { loans, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";
import { formatKES } from "@/lib/format";
import { AppShell } from "../../../Components/AppShell";
import LoanActionsModal from "../../../Components/LoanActionsModal";
import AddLoanModal from "../../../Components/AddLoanModal";
import {
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  TrendingUp,
  Clock,
  HelpCircle,
  AlertCircle,
  Lightbulb,
} from "lucide-react";

export default async function LoansPage() {
  const userId = await requireOwnUserId();

  // 1. Fetch current user for AppShell & personalization
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  // 2. Fetch all loans for this user
  const rows = await db
    .select()
    .from(loans)
    .where(eq(loans.userId, userId))
    .orderBy(desc(loans.id));

  // 3. Dynamic metrics calculation
  const totalBorrowed = rows.reduce(
    (sum, l) => sum + Number(l.amountBorrowed),
    0,
  );
  const totalRepaid = rows.reduce((sum, l) => sum + Number(l.amountRepaid), 0);
  const totalOwed = rows.reduce(
    (sum, l) =>
      sum + Math.max(Number(l.amountBorrowed) - Number(l.amountRepaid), 0),
    0,
  );

  const overallProgress =
    totalBorrowed > 0
      ? Math.min(Math.round((totalRepaid / totalBorrowed) * 100), 100)
      : 100;

  const activeLoansCount = rows.filter((l) => l.status === "active").length;
  const paidLoansCount = rows.filter((l) => l.status === "paid").length;

  return (
    <AppShell userName={user?.name ?? "Student"} notificationCount={0}>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Top Bar: Title & Total Owed Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-extrabold text-on-background">
              My Loans
            </h1>
            <p className="text-xs md:text-sm text-on-surface-variant font-medium">
              &quot;Every small payment is a step toward freedom! You&apos;ve
              got this! ✨&quot;
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-pill bg-surface-container-high px-4 py-2 border border-outline-variant flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Total Owed:
              </span>
              <span className="font-mono font-extrabold text-sm md:text-base text-primary">
                {formatKES(totalOwed)}
              </span>
            </div>
            <AddLoanModal />
          </div>
        </div>

        {/* HERO SECTION: Mascot Advice & Progress Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mascot Advice Speech Bubble */}
          <div className="rounded-2xl bg-secondary-container cloud-card p-6 border border-outline-variant flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-secondary shadow-sm">
                <Sparkles size={20} />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-on-secondary-container">
                Mascot Advice
              </span>
            </div>

            <div className="bg-surface-container-lowest/90 backdrop-blur-sm rounded-xl p-4 my-3 text-xs md:text-sm font-medium text-on-surface leading-relaxed shadow-sm">
              &quot;Repaying loans is like leveling up your financial stamina!
              Prioritize high-interest ones first.&quot;
            </div>

            <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
              <span>Active: {activeLoansCount}</span>
              <span>Paid Off: {paidLoansCount}</span>
            </div>
          </div>

          {/* Overall Progress & Summary Stats */}
          <div className="lg:col-span-2 rounded-2xl bg-surface-container-lowest cloud-card p-6 md:p-8 border border-outline-variant flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Total Paid Back Badge */}
              <div className="rounded-xl bg-tertiary-container/50 border border-tertiary/20 p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-tertiary text-on-tertiary flex items-center justify-center shrink-0">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                    Total Repaid
                  </span>
                  <span className="font-mono font-bold text-lg text-on-surface">
                    {formatKES(totalRepaid)}
                  </span>
                </div>
              </div>

              {/* Total Borrowed Badge */}
              <div className="rounded-xl bg-surface-container border border-outline-variant p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <Clock size={20} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                    Total Borrowed
                  </span>
                  <span className="font-mono font-bold text-lg text-on-surface">
                    {formatKES(totalBorrowed)}
                  </span>
                </div>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-6 pt-4 border-t border-outline-variant/60">
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Overall Repayment Progress
                </span>
                <span className="font-mono font-bold text-sm text-on-surface">
                  {overallProgress}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-surface-container-highest inner-sunken overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION: Your Loan Deck */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-display font-bold text-on-surface">
              Your Loan Deck
            </h2>
            <div className="flex gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant border border-outline-variant">
                Active ({activeLoansCount})
              </span>
              <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant border border-outline-variant">
                Paid ({paidLoansCount})
              </span>
            </div>
          </div>

          {/* Empty State */}
          {rows.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-lowest cloud-card p-10 text-center border border-outline-variant space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-tertiary-container text-tertiary flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <h3 className="font-display font-bold text-base text-on-surface">
                No active loans!
              </h3>
              <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                You have zero debt recorded. If you borrow money or use student
                emergency funds, add them here to track repayments.
              </p>
            </div>
          ) : (
            /* Dynamic Loan Deck List */
            <div className="space-y-3">
              {rows.map((l) => {
                const borrowed = Number(l.amountBorrowed);
                const repaid = Number(l.amountRepaid);
                const remaining = Math.max(borrowed - repaid, 0);
                const pctRepaid =
                  borrowed > 0
                    ? Math.min(Math.round((repaid / borrowed) * 100), 100)
                    : 0;
                const isPaid = l.status === "paid" || remaining === 0;

                return (
                  <div
                    key={l.id}
                    className="rounded-2xl bg-surface-container-lowest cloud-card p-5 border border-outline-variant hover:border-outline transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Left: Lender & Title & Tag */}
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            isPaid
                              ? "bg-tertiary-container text-on-tertiary-container"
                              : "bg-primary-container text-on-primary-container"
                          }`}
                        >
                          {isPaid ? "Paid off" : `${pctRepaid}% repaid`}
                        </span>
                        <span className="text-xs font-medium text-on-surface-variant">
                          Borrowed from:{" "}
                          <strong className="text-on-surface">
                            {l.lender}
                          </strong>
                        </span>
                      </div>
                      <h3 className="text-base font-display font-bold text-on-surface">
                        {l.name}
                      </h3>

                      {/* Mini inline progress bar */}
                      <div className="w-full max-w-sm pt-2">
                        <div className="flex justify-between text-[11px] text-on-surface-variant mb-1">
                          <span>Paid: {formatKES(repaid)}</span>
                          <span>Total: {formatKES(borrowed)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isPaid ? "bg-tertiary" : "bg-primary"
                            }`}
                            style={{ width: `${pctRepaid}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right: Remaining Balance & Repay Button */}
                    <div className="flex items-center justify-between md:justify-end gap-6 pt-2 md:pt-0 border-t md:border-t-0 border-outline-variant/50">
                      <div className="text-left md:text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                          {isPaid ? "Cleared Balance" : "Remaining"}
                        </span>
                        <span
                          className={`font-mono font-extrabold text-lg ${
                            isPaid ? "text-tertiary" : "text-on-surface"
                          }`}
                        >
                          {formatKES(remaining)}
                        </span>
                      </div>

                      {!isPaid ? (
                        <LoanActionsModal
                          loanId={l.id}
                          loanName={l.name}
                          remainingAmount={remaining}
                        />
                      ) : (
                        <div className="px-4 py-2 rounded-pill bg-surface-container text-xs font-bold text-on-surface-variant flex items-center gap-1">
                          <CheckCircle2 size={14} className="text-tertiary" />
                          Completed
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BOTTOM PRO TIP BANNER */}
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb size={20} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-display font-bold uppercase tracking-wider text-on-surface">
              Pro Tip
            </h4>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Repaying just KES 100 extra each week reduces your stress levels
              significantly! Once a loan is cleared, allocate that old repayment
              amount into your Safety Fund.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
