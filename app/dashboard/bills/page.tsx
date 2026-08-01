import { db } from "@/db";
import { obligations, budgetCategories, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireOwnUserId } from "@/lib/auth";
import { formatKES } from "@/lib/format";
import { AppShell } from "../../../Components/AppShell";
import BillActions from "../../../Components/BillActions";
import AddBillModal from "../../../Components/AddBillModal";
import {
  Lock,
  Calendar as CalendarIcon,
  Download,
  ShieldCheck,
  Wifi,
  Home,
  Droplet,
  Tv,
  Music,
} from "lucide-react";

export default async function BillsPage() {
  const userId = await requireOwnUserId();

  // Fetch User
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  // Fetch Bills
  const bills = await db
    .select()
    .from(obligations)
    .where(eq(obligations.userId, userId));

  // Fetch Savings / Emergency Goals for Safety Net Progress
  const categories = await db
    .select()
    .from(budgetCategories)
    .where(eq(budgetCategories.userId, userId));

  const emergencyGoal = categories.find((c) => c.type === "emergency");
  const targetGoal = categories.find((c) => c.type === "target_goal");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const regularBills = bills.filter((b) => b.type !== "subscription");
  const subscriptions = bills.filter((b) => b.type === "subscription");

  const totalOwed = bills.reduce((sum, b) => sum + Number(b.amountOwed), 0);
  const totalSecured = bills.reduce(
    (sum, b) => sum + Number(b.lockedAmount),
    0,
  );

  const securedPct =
    totalOwed > 0
      ? Math.min(Math.round((totalSecured / totalOwed) * 100), 100)
      : 0;

  const currentMonthName = today.toLocaleString("en-KE", { month: "long" });
  const currentDay = today.getDate();

  // Generate EXACTLY 7 days around the current date using native Date math
  const calendarDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      today.getFullYear(),
      today.getMonth(),
      currentDay - 3 + i,
    );
    const dayNum = d.getDate();
    const dayBills = bills.filter((b) => {
      if (!b.dueDate) return false;
      const bd = new Date(b.dueDate);
      return (
        bd.getDate() === d.getDate() &&
        bd.getMonth() === d.getMonth() &&
        bd.getFullYear() === d.getFullYear()
      );
    });
    return { dayNum, dayBills, isToday: i === 3 };
  });

  return (
    <AppShell userName={user?.name ?? "Student"} notificationCount={0}>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* TOP HERO BANNER: SMART LOCK SECURED */}
        <div className="rounded-2xl bg-surface-container-lowest cloud-card p-6 md:p-8 border border-outline-variant flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Lock size={14} />
              <span>Smart Lock Secured</span>
            </div>
            <div className="text-3xl md:text-4xl font-mono font-black text-on-surface">
              {formatKES(totalSecured)}
            </div>
            <p className="text-xs md:text-sm text-on-surface-variant font-medium leading-relaxed">
              Your rent and Wi-Fi funds are safe! We locked these so you
              don&apos;t accidentally spend them on boba. 🔒
            </p>
          </div>

          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-primary-container/60 border-2 border-primary/20 flex items-center justify-center shrink-0 floating-mascot text-4xl">
            🐰
          </div>
        </div>

        {/* MAIN LAYOUT: Bills Grid & Calendar vs Side Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Calendar & Obligations */}
          <div className="lg:col-span-2 space-y-6">
            {/* Calendar Widget */}
            <div className="rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-on-surface flex items-center gap-2">
                  <CalendarIcon size={18} className="text-primary" />
                  {currentMonthName} Bills Schedule
                </h2>
                <span className="text-xs text-on-surface-variant font-medium">
                  {today.getFullYear()}
                </span>
              </div>

              {/* Day Strips (7 Columns, 7 Items Only) */}
              <div className="grid grid-cols-7 gap-2 pt-2">
                {calendarDays.map(({ dayNum, dayBills, isToday }, i) => {
                  const hasDue = dayBills.length > 0;

                  return (
                    <div
                      key={`${dayNum}-${i}`}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
                        isToday
                          ? "bg-primary text-on-primary border-primary shadow-sm"
                          : hasDue
                            ? "bg-primary-container/30 border-primary/30 text-on-surface"
                            : "bg-surface-container border-outline-variant/60 text-on-surface-variant"
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                        Day
                      </span>
                      <span className="text-sm md:text-base font-mono font-bold">
                        {dayNum}
                      </span>
                      {hasDue && (
                        <div className="w-2 h-2 rounded-full bg-tertiary mt-1" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bills Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {regularBills.map((b) => (
                <BillGridCard key={b.id} bill={b} today={today} />
              ))}

              {/* Add New Obligation Card Modal */}
              <AddBillModal />
            </div>

            {/* Other Subscriptions Section */}
            {subscriptions.length > 0 && (
              <div className="rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
                <h3 className="font-display font-bold text-base text-on-surface flex items-center gap-2">
                  <Tv size={18} className="text-tertiary" />
                  Other Subscriptions
                </h3>
                <div className="space-y-2">
                  {subscriptions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl bg-surface-container px-4 py-3 border border-outline-variant/50"
                    >
                      <div className="flex items-center gap-2.5">
                        <Music size={16} className="text-on-surface-variant" />
                        <span className="font-bold text-xs md:text-sm text-on-surface">
                          {s.name}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-sm text-on-surface">
                        {formatKES(Number(s.amountOwed))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Widgets */}
          <div className="space-y-6">
            {/* Safety Net Progress Widget */}
            <div className="rounded-2xl bg-surface-container-lowest cloud-card p-5 border border-outline-variant space-y-4">
              <h3 className="font-display font-bold text-sm text-on-surface flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-primary" />
                Safety Net Progress
              </h3>

              <div className="space-y-3 text-xs">
                {/* Emergency Fund */}
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-on-surface-variant">
                      Emergency Fund
                    </span>
                    <span className="font-mono font-bold text-primary">
                      {emergencyGoal
                        ? `${Math.min(
                            Math.round(
                              (Number(emergencyGoal.amountAllocated) /
                                Number(emergencyGoal.goalAmount || 1)) *
                                100,
                            ),
                            100,
                          )}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${
                          emergencyGoal
                            ? Math.min(
                                Math.round(
                                  (Number(emergencyGoal.amountAllocated) /
                                    Number(emergencyGoal.goalAmount || 1)) *
                                    100,
                                ),
                                100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Savings Goal */}
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-on-surface-variant">
                      Goal Savings Fund
                    </span>
                    <span className="font-mono font-bold text-tertiary">
                      {targetGoal
                        ? `${Math.min(
                            Math.round(
                              (Number(targetGoal.amountAllocated) /
                                Number(targetGoal.goalAmount || 1)) *
                                100,
                            ),
                            100,
                          )}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-tertiary"
                      style={{
                        width: `${
                          targetGoal
                            ? Math.min(
                                Math.round(
                                  (Number(targetGoal.amountAllocated) /
                                    Number(targetGoal.goalAmount || 1)) *
                                    100,
                                ),
                                100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Mascot Speech Bubble Card */}
            <div className="rounded-2xl bg-secondary-container/40 border border-secondary/20 p-5 cloud-card space-y-3 relative">
              <p className="text-xs text-on-secondary-container font-medium leading-relaxed">
                &quot;Hey student, You&apos;ve already secured{" "}
                <span className="font-bold text-primary">{securedPct}%</span> of
                your bills for this month. You&apos;re doing amazing! Keep
                locking your budget and we&apos;ll reach 100% in no time.&quot;
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-2xl">🧸</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Salio Buddy
                </span>
              </div>
            </div>

            {/* Monthly Summary Widget */}
            <div className="rounded-2xl bg-surface-container-lowest cloud-card p-5 border border-outline-variant space-y-4">
              <h3 className="font-display font-bold text-sm text-on-surface">
                Monthly Summary
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-surface-container border border-outline-variant/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                    Total Bills
                  </span>
                  <span className="text-sm font-mono font-extrabold text-on-surface">
                    {formatKES(totalOwed)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-primary-container/40 border border-primary/20">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                    Secured
                  </span>
                  <span className="text-sm font-mono font-extrabold text-primary">
                    {formatKES(totalSecured)}
                  </span>
                </div>
              </div>

              <button className="jelly-button w-full flex items-center justify-center gap-2 rounded-pill bg-tertiary-container text-on-tertiary-container py-2.5 text-xs font-bold hover:opacity-90">
                <Download size={14} />
                <span>Download Receipt Hub</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function BillGridCard({
  bill,
  today,
}: {
  bill: typeof obligations.$inferSelect;
  today: Date;
}) {
  const daysLeft = bill.dueDate
    ? Math.ceil((new Date(bill.dueDate).getTime() - today.getTime()) / 86400000)
    : null;
  const urgent = daysLeft !== null && daysLeft <= 2 && !bill.isPaid;

  const IconComponent = bill.name.toLowerCase().includes("hostel")
    ? Home
    : bill.name.toLowerCase().includes("wi-fi") ||
        bill.name.toLowerCase().includes("wifi")
      ? Wifi
      : Droplet;

  return (
    <div
      className={`rounded-2xl p-5 bg-surface-container-lowest cloud-card border transition-all flex flex-col justify-between ${
        urgent ? "border-error shadow-sm" : "border-outline-variant"
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <IconComponent size={20} />
          </div>

          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
              bill.isPaid
                ? "bg-emerald-100 text-emerald-800"
                : urgent
                  ? "bg-error-container text-on-error-container"
                  : "bg-surface-container-high text-on-surface-variant"
            }`}
          >
            {bill.isPaid
              ? "Paid"
              : daysLeft !== null
                ? daysLeft < 0
                  ? "Overdue"
                  : daysLeft === 0
                    ? "Due Today"
                    : `Due in ${daysLeft}d`
                : "Pending"}
          </span>
        </div>

        <div>
          <h4 className="font-display font-bold text-base text-on-surface">
            {bill.name}
          </h4>
          <p className="text-xs text-on-surface-variant">
            {bill.paymentMethod || "Monthly accommodation"}
          </p>
        </div>

        <div className="text-base font-mono font-extrabold text-on-surface">
          {formatKES(Number(bill.amountOwed))}
        </div>
      </div>

      <BillActions bill={bill} />
    </div>
  );
}
