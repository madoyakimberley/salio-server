import { db } from "@/db";
import { budgetCategories, savingsLog, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";
import { formatKES } from "@/lib/format";
import { AppShell } from "../../../Components/AppShell";
import CreateSafetyFundForm from "../../../Components/CreateSafetyFundForm";
import SafetySaveActions from "../../../Components/SafetySaveActions";
import {
  PiggyBank,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Hash,
  Wallet,
} from "lucide-react";

export default async function SafetyPage() {
  const userId = await requireOwnUserId();

  // 1. Fetch current user
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  // 2. Fetch emergency fund from database
  const [fund] = await db
    .select()
    .from(budgetCategories)
    .where(
      and(
        eq(budgetCategories.userId, userId),
        eq(budgetCategories.type, "emergency"),
      ),
    )
    .limit(1);

  // 3. Fetch savings log rituals dynamically
  const rituals = fund
    ? await db
        .select()
        .from(savingsLog)
        .where(
          and(
            eq(savingsLog.userId, userId),
            eq(savingsLog.categoryId, fund.id),
          ),
        )
        .orderBy(desc(savingsLog.createdAt))
        .limit(10)
    : [];

  // EMPTY STATE — Render dynamic creation form
  if (!fund) {
    return (
      <AppShell userName={user?.name ?? "Student"} notificationCount={0}>
        <div className="max-w-xl mx-auto mt-12 rounded-2xl bg-surface-container cloud-card p-8 text-center space-y-4 border border-outline-variant">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary-container text-primary flex items-center justify-center">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-display font-bold text-on-surface">
            No safety fund set up yet
          </h1>
          <p className="text-on-surface-variant text-sm max-w-md mx-auto">
            Set a target and start building your emergency cushion so unexpected
            campus expenses never catch you off guard.
          </p>
          <CreateSafetyFundForm />
        </div>
      </AppShell>
    );
  }

  // Calculate dynamic metrics from database
  const current = Number(fund.amountAllocated);
  const target = Number(fund.goalAmount ?? 0);
  const pct =
    target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;

  const remainingToGoal = Math.max(target - current, 0);
  const totalRitualsCount = rituals.length;
  const averageContribution =
    totalRitualsCount > 0
      ? Math.round(
          rituals.reduce((sum, r) => sum + Number(r.amount), 0) /
            totalRitualsCount,
        )
      : 0;

  return (
    <AppShell userName={user?.name ?? "Student"} notificationCount={0}>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-on-background flex items-center gap-2">
            Safety First!
          </h1>
          <p className="text-on-surface-variant text-xs md:text-sm font-medium">
            Building your personal safety net, one coin at a time. ✨
          </p>
        </div>

        {/* TOP SECTION: Main Goal Card & Action Box */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Dynamic Goal Card */}
          <div className="lg:col-span-2 rounded-2xl bg-surface-container-lowest cloud-card p-6 md:p-8 border border-outline-variant relative overflow-hidden flex flex-col justify-between">
            <PiggyBank
              size={140}
              className="absolute -right-6 -top-6 text-surface-container-highest/40 pointer-events-none"
            />

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-primary text-on-primary">
                  {pct >= 100 ? "Goal Reached! 🎉" : "Active Cushion"}
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl font-display font-extrabold text-on-surface mt-3">
                The &quot;{fund.name}&quot;
              </h2>
              <p className="text-xs md:text-sm text-on-surface-variant mt-2 max-w-lg leading-relaxed">
                Your ultimate shield against broken laptops, surprise expenses,
                and rainy days on campus. Don&apos;t let unexpected costs take
                your peace!
              </p>
            </div>

            {/* Savings Progress Bar & Figures */}
            <div className="mt-8 pt-6 border-t border-outline-variant/60">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant block">
                    Current Savings
                  </span>
                  <span className="text-3xl md:text-4xl font-mono font-extrabold text-primary">
                    {formatKES(current)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs md:text-sm font-semibold text-on-surface-variant">
                    Goal: {formatKES(target)} ·{" "}
                    <strong className="text-on-surface">{pct}% Complete</strong>
                  </span>
                </div>
              </div>

              <div className="h-4 rounded-full bg-surface-container-highest inner-sunken overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Action Card — Connects to /api/safety */}
          <div className="rounded-2xl bg-secondary-container cloud-card p-6 flex flex-col items-center justify-between text-center relative overflow-hidden border border-outline-variant">
            <div className="w-12 h-12 rounded-full bg-surface-container-lowest shadow-md flex items-center justify-center text-secondary mb-2">
              <Sparkles size={24} />
            </div>
            <SafetySaveActions categoryId={fund.id} />
          </div>
        </div>

        {/* MIDDLE SECTION: 100% Dynamic Metrics Calculated from DB */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-5 flex items-center gap-4 elevate-sticker">
            <div className="w-12 h-12 rounded-xl bg-tertiary-container text-tertiary flex items-center justify-center shrink-0">
              <Wallet size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider block">
                Remaining to Goal
              </span>
              <span className="text-lg font-mono font-bold text-on-surface">
                {formatKES(remainingToGoal)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-5 flex items-center gap-4 elevate-sticker">
            <div className="w-12 h-12 rounded-xl bg-primary-container text-primary flex items-center justify-center shrink-0">
              <Hash size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider block">
                Total Save Rituals
              </span>
              <span className="text-lg font-mono font-bold text-on-surface">
                {totalRitualsCount}{" "}
                {totalRitualsCount === 1 ? "entry" : "entries"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-5 flex items-center gap-4 elevate-sticker">
            <div className="w-12 h-12 rounded-xl bg-secondary-container text-secondary flex items-center justify-center shrink-0">
              <TrendingUp size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider block">
                Avg. Save Amount
              </span>
              <span className="text-lg font-mono font-bold text-on-surface">
                {formatKES(averageContribution)}
              </span>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Why we save & Recent Rituals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Comparison Box */}
          <div className="lg:col-span-2 rounded-2xl bg-surface-container-low border border-outline-variant p-6 md:p-8 space-y-6">
            <h3 className="text-lg md:text-xl font-display font-bold text-on-surface">
              Why we save for the &quot;{fund.name}&quot;
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
              {/* Left: The Loan Trap */}
              <div className="rounded-xl bg-error-container/30 border border-error/20 p-5 space-y-3">
                <div className="flex items-center gap-2 text-error font-display font-bold text-sm">
                  <AlertTriangle size={18} />
                  <span>The Loan Trap</span>
                </div>
                <p className="text-xs italic text-on-surface-variant">
                  &quot;I&apos;ll just borrow till HELB/allowance comes...&quot;
                </p>
                <ul className="space-y-2 text-xs text-on-surface">
                  <li className="flex items-start gap-2">
                    <span className="text-error font-bold">•</span>
                    <span>High interest rates (up to 20%+)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-error font-bold">•</span>
                    <span>Aggressive collection calls</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-error font-bold">•</span>
                    <span>Endless balance-transfer stress</span>
                  </li>
                </ul>
              </div>

              {/* VS Badge */}
              <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-highest border border-outline text-[10px] font-bold items-center justify-center z-10 shadow-sm">
                VS
              </div>

              {/* Right: The Crash Pad Way */}
              <div className="rounded-xl bg-tertiary-container/40 border border-tertiary/30 p-5 space-y-3">
                <div className="flex items-center gap-2 text-tertiary font-display font-bold text-sm">
                  <CheckCircle2 size={18} />
                  <span>The Crash Pad Way</span>
                </div>
                <p className="text-xs italic text-on-surface-variant">
                  &quot;I have my own campus funds ready!&quot;
                </p>
                <ul className="space-y-2 text-xs text-on-surface">
                  <li className="flex items-start gap-2">
                    <span className="text-tertiary font-bold">•</span>
                    <span>0% interest, 100% your money</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-tertiary font-bold">•</span>
                    <span>Total peace of mind during exams</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-tertiary font-bold">•</span>
                    <span>Earn small interest while it sits</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Recent Rituals + Protected Banner */}
          <div className="space-y-4 flex flex-col justify-between">
            {/* Recent Rituals Card */}
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant p-6 space-y-4">
              <h3 className="font-display font-bold text-on-surface">
                Recent Rituals
              </h3>

              {rituals.length === 0 ? (
                <p className="text-on-surface-variant text-xs py-4 text-center">
                  No entries yet — your first save starts the log.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {rituals.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs"
                    >
                      <span className="font-medium text-on-surface truncate pr-2">
                        {r.label}
                      </span>
                      <span className="font-mono font-bold text-tertiary shrink-0">
                        +{formatKES(Number(r.amount))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* You're Protected Banner */}
            <div className="rounded-2xl bg-primary-container/40 border border-primary/30 p-5 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-primary font-display font-bold text-sm">
                <ShieldCheck size={18} />
                <span>
                  {pct >= 100 ? "Fully Protected!" : "Building Protection!"}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                This fund covers your essentials for campus emergencies. Keep
                saving to reach total security!
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
