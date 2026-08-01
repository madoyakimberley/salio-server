import { db } from "@/db";
import { budgetCategories, obligations, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";
import { formatKES } from "@/lib/format";
import { iconForCategory } from "@/lib/icons";
import Link from "next/link";
import { AppShell } from "../../../Components/AppShell";
import LogSpendModal from "../../../Components/LogSpendModal";
import AddBudgetCategoryModal from "../../../Components/AddBudgetCategoryModal";
import {
  Sparkles,
  PieChart,
  ArrowRight,
  Receipt,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";

export default async function BudgetsPage() {
  const userId = await requireOwnUserId();

  // 1. Fetch current user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  // 2. Fetch all budget categories
  const allCategories = await db
    .select()
    .from(budgetCategories)
    .where(eq(budgetCategories.userId, userId));

  const allocations = allCategories.filter(
    (c) => c.type !== "target_goal" && c.type !== "emergency",
  );
  const goal = allCategories.find((c) => c.type === "target_goal");

  // 3. Dynamic metrics calculation
  const totalBudget = allocations.reduce(
    (sum, c) => sum + Number(c.amountAllocated),
    0,
  );
  const totalSpent = allocations.reduce(
    (sum, c) => sum + Number(c.amountSpent),
    0,
  );
  const spentRatio = totalBudget > 0 ? totalSpent / totalBudget : 0;

  // 4. Fetch unpaid fixed bills dynamically
  const fixedBills = await db
    .select()
    .from(obligations)
    .where(and(eq(obligations.userId, userId), eq(obligations.isPaid, false)))
    .limit(3);

  const encouragement =
    spentRatio < 0.5
      ? "You're doing great with your allocations!"
      : spentRatio < 0.85
        ? "Keeping pace — watch the next few days."
        : "Getting close to your limit — take it easy this week.";

  return (
    <AppShell userName={user?.name ?? "Student"} notificationCount={0}>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* HERO CARD: Speech Bubble + Dynamic Badges */}
        <div className="rounded-2xl bg-surface-container-lowest cloud-card p-6 md:p-8 border border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-3 max-w-xl">
            {/* Mascot Advice Speech Bubble */}
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1.5 text-xs font-bold text-on-primary-container shadow-sm">
              <Sparkles size={14} />
              <span>&quot;{encouragement}&quot; ✨</span>
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-display font-extrabold text-on-surface">
                Monthly Budget
              </h1>
              <p className="text-on-surface-variant text-xs md:text-sm font-medium mt-1 leading-relaxed">
                Let&apos;s keep track of your spending categories to ensure you
                have enough for finals snacks,{" "}
                {user?.name?.split(" ")[0] ?? "there"}!
              </p>
            </div>
          </div>

          {/* Dynamic Badges Container */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 md:gap-4 shrink-0">
            {/* Total Budget Pill Badge */}
            <div className="rounded-2xl bg-surface-container border border-outline-variant p-4 min-w-[140px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                Total Budget
              </span>
              <span className="text-lg md:text-xl font-mono font-extrabold text-on-surface">
                {formatKES(totalBudget)}
              </span>
            </div>

            {/* Spent So Far Pill Badge */}
            <div className="rounded-2xl bg-tertiary-container/50 border border-tertiary/20 p-4 min-w-[140px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                Spent So Far
              </span>
              <span className="text-lg md:text-xl font-mono font-extrabold text-tertiary">
                {formatKES(totalSpent)}
              </span>
            </div>
          </div>
        </div>

        {/* MAIN LAYOUT: Allocations (Left) vs Bills & Goal (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Monthly Allocations */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg md:text-xl font-display font-bold text-on-surface flex items-center gap-2">
                <PieChart size={20} className="text-primary" />
                Monthly Allocations
              </h2>
              <AddBudgetCategoryModal />
            </div>

            {allocations.length === 0 ? (
              <div className="rounded-2xl bg-surface-container-lowest cloud-card p-10 text-center border border-outline-variant space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-container text-primary flex items-center justify-center">
                  <Receipt size={24} />
                </div>
                <h3 className="font-display font-bold text-base text-on-surface">
                  No categories set up yet!
                </h3>
                <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
                  Add categories like Food &amp; Drinks, Transport, or Study
                  Materials to start tracking your monthly limits.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {allocations.map((c) => {
                  const allocated = Number(c.amountAllocated);
                  const spent = Number(c.amountSpent);
                  const pct =
                    allocated > 0
                      ? Math.min(Math.round((spent / allocated) * 100), 100)
                      : 0;
                  const over = spent > allocated;
                  const Icon = iconForCategory(c.name);

                  return (
                    <div
                      key={c.id}
                      className="rounded-2xl bg-surface-container-lowest cloud-card p-5 border border-outline-variant hover:border-outline transition-colors space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                            <Icon size={18} />
                          </div>
                          <div>
                            <span className="font-display font-bold text-sm md:text-base text-on-surface block">
                              {c.name}
                            </span>
                            <span className="text-[11px] text-on-surface-variant font-mono">
                              {formatKES(spent)} / {formatKES(allocated)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <LogSpendModal
                            categoryId={c.id}
                            categoryName={c.name}
                            allocated={allocated}
                            spent={spent}
                          />
                        </div>
                      </div>

                      {/* Progress Bar & Status Text */}
                      <div className="space-y-1">
                        <div className="h-3 rounded-full bg-surface-container-highest inner-sunken overflow-hidden p-0.5">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ease-out ${
                              over
                                ? "bg-error"
                                : pct >= 85
                                  ? "bg-amber-500"
                                  : "bg-primary"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center text-[11px] font-medium pt-0.5">
                          <span
                            className={
                              over
                                ? "text-error font-bold"
                                : "text-on-surface-variant"
                            }
                          >
                            {over
                              ? "Over Budget!"
                              : `${formatKES(Math.max(allocated - spent, 0))} left`}
                          </span>
                          <span className="font-mono font-bold text-on-surface">
                            {pct}% used
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Fixed Bills & Target Goal */}
          <div className="space-y-6">
            {/* Fixed Bills Card */}
            <div className="rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
              <div className="flex justify-between items-center border-b border-outline-variant pb-3">
                <h3 className="font-display font-bold text-base text-on-surface">
                  Fixed Bills
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-error-container text-on-error-container">
                  Unpaid ({fixedBills.length})
                </span>
              </div>

              {fixedBills.length === 0 ? (
                <p className="text-on-surface-variant text-xs py-4 text-center">
                  No upcoming bills due. You&apos;re all clear!
                </p>
              ) : (
                <div className="space-y-3">
                  {fixedBills.map((b) => (
                    <div
                      key={b.id}
                      className="flex justify-between items-center p-3 rounded-xl bg-surface-container border border-outline-variant/60 text-xs"
                    >
                      <div>
                        <div className="font-bold text-on-surface">
                          {b.name}
                        </div>
                        <div className="text-[11px] text-on-surface-variant">
                          {b.dueDate
                            ? `Due ${new Date(b.dueDate).toLocaleDateString(
                                "en-KE",
                                { month: "short", day: "numeric" },
                              )}`
                            : b.type}
                        </div>
                      </div>
                      <span className="font-mono font-bold text-on-surface">
                        {formatKES(Number(b.amountOwed))}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <Link
                href="/dashboard/bills"
                className="jelly-button w-full flex items-center justify-center gap-1.5 rounded-pill bg-secondary-container text-on-secondary-container py-2.5 text-xs font-bold hover:opacity-90 transition-opacity block text-center"
              >
                <span>Manage All Bills</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Target Goal Widget (e.g. Next Trip Goal 🌴) */}
            {goal && (
              <div className="rounded-2xl bg-secondary-container cloud-card p-5 border border-outline-variant space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-display font-bold text-on-secondary-container flex items-center gap-1.5">
                    🎯 {goal.name}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-surface-container-lowest text-on-surface">
                    Goal
                  </span>
                </div>

                <div className="text-xs font-mono font-bold text-on-secondary-container flex justify-between">
                  <span>Saved: {formatKES(Number(goal.amountAllocated))}</span>
                  <span>{formatKES(Number(goal.goalAmount ?? 0))}</span>
                </div>

                <div className="h-2.5 rounded-full bg-surface-container-lowest/60 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.min(
                        Math.round(
                          (Number(goal.amountAllocated) /
                            Number(goal.goalAmount || 1)) *
                            100,
                        ),
                        100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SECTION: Student Smart Tips */}
        <div className="space-y-4">
          <h2 className="text-lg md:text-xl font-display font-bold text-on-surface flex items-center gap-2">
            <Lightbulb size={20} className="text-tertiary" />
            Student Smart Tips
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                text: "Meal prep saves 40% vs campus canteen!",
                bg: "bg-tertiary-container/60 text-on-tertiary-container border-tertiary/20",
              },
              {
                text: "Use your student ID for bus & store discounts.",
                bg: "bg-secondary-container/70 text-on-secondary-container border-secondary/20",
              },
              {
                text: "Turn off lights when leaving your dorm room.",
                bg: "bg-primary-container/60 text-on-primary-container border-primary/20",
              },
              {
                text: "Set aside KES 500 each week for weekend fun.",
                bg: "bg-surface-container text-on-surface border-outline-variant",
              },
            ].map((tip, i) => (
              <div
                key={i}
                className={`rounded-2xl p-5 text-xs md:text-sm font-medium border leading-relaxed cloud-card flex items-center justify-center text-center ${tip.bg}`}
              >
                {tip.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
