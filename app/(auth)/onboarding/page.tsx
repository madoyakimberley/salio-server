// app/(auth)/onboarding/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { api } from "../../../lib/api";
import { DatePicker } from "../../../Components/DatePicker";

type Bill = { name: string; amountOwed: string; dueDate: string };
type Loan = { lender: string; amountBorrowed: string; amountRepaid: string };

function parseMpesaBalance(raw: string): number | null {
  const match = raw.match(/balance\s+is\s+(?:Ksh|KES)\s*([\d,]+\.?\d*)/i);
  if (!match) return null;
  return parseFloat(match[1].replace(/,/g, ""));
}

function n(s: string): number {
  const parsed = parseFloat(s);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // ---- Step 1: Wallets ----
  const [usesMpesa, setUsesMpesa] = useState<boolean | null>(null);
  const [smsText, setSmsText] = useState("");
  const [mpesaBalance, setMpesaBalance] = useState("");
  const [parseNotice, setParseNotice] = useState<string | null>(null);
  const [bankBalance, setBankBalance] = useState("");

  // Auto-parse: fires automatically as the user types/pastes, debounced
  // so it doesn't try to parse on every single keystroke.
  useEffect(() => {
    if (!usesMpesa || smsText.trim().length < 10) {
      setParseNotice(null);
      return;
    }
    const timer = setTimeout(() => {
      const parsed = parseMpesaBalance(smsText);
      if (parsed === null) {
        setParseNotice(
          "Couldn't find a balance in that message — enter it manually below.",
        );
      } else {
        setParseNotice(null);
        setMpesaBalance(String(parsed));
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [smsText, usesMpesa]);

  // ---- Step 2: Bills ----
  const [bills, setBills] = useState<Bill[]>([
    { name: "", amountOwed: "", dueDate: "" },
  ]);

  // ---- Step 3: Emergency fund ----
  const [emergencyGoal, setEmergencyGoal] = useState("");
  const [emergencySaved, setEmergencySaved] = useState("");

  // ---- Step 4: Loans ----
  const [loans, setLoans] = useState<Loan[]>([
    { lender: "", amountBorrowed: "", amountRepaid: "" },
  ]);

  // ---- Step 5: Outings & rewards ----
  const [outingLimit, setOutingLimit] = useState("");
  const [rewardName, setRewardName] = useState("");
  const [rewardGoal, setRewardGoal] = useState("");

  function updateBill(idx: number, patch: Partial<Bill>) {
    setBills((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    );
  }
  function addBill() {
    setBills((prev) => [...prev, { name: "", amountOwed: "", dueDate: "" }]);
  }
  function removeBill(idx: number) {
    setBills((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateLoan(idx: number, patch: Partial<Loan>) {
    setLoans((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    );
  }
  function addLoan() {
    setLoans((prev) => [
      ...prev,
      { lender: "", amountBorrowed: "", amountRepaid: "" },
    ]);
  }
  function removeLoan(idx: number) {
    setLoans((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleFinish() {
    setError(null);
    setSubmitting(true);

    const result = await api.onboarding({
      accounts: {
        mpesaBalance: usesMpesa ? n(mpesaBalance) : 0,
        bankBalance: n(bankBalance),
      },
      bills: bills
        .filter((b) => b.name.trim() !== "")
        .map((b) => ({
          name: b.name,
          amountOwed: n(b.amountOwed),
          dueDate: b.dueDate,
        })),
      emergency: {
        goalAmount: n(emergencyGoal),
        savedAmount: n(emergencySaved),
      },
      loans: loans
        .filter((l) => l.lender.trim() !== "")
        .map((l) => ({
          lender: l.lender,
          amountBorrowed: n(l.amountBorrowed),
          amountRepaid: n(l.amountRepaid),
        })),
      rewards: {
        outingLimit: n(outingLimit),
        rewardName: rewardName.trim() || null,
        rewardGoal: rewardName.trim() ? n(rewardGoal) : null,
      },
    });

    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/dashboard");
  }

  const stageLabel = [
    "Welcome to Salio. Let's link your wallets.",
    "Lock down your fixed bills.",
    "Build your crash pad.",
    "Face your debts honestly.",
    "Design your rewards with Salio.",
  ][step - 1];

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen p-5 bg-background overflow-x-hidden">
      <header className="fixed top-0 left-0 w-full p-4 flex items-center justify-between z-20 max-w-lg mx-auto right-0">
        {step > 1 ? (
          <button
            onClick={() => {
              setError(null);
              setStep((s) => s - 1);
            }}
            className="flex items-center gap-1 text-sm font-semibold text-primary hover:opacity-80 transition-opacity"
          >
            <ArrowLeft size={18} /> Back
          </button>
        ) : (
          <div />
        )}
        <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant bg-surface-container px-3 py-1 rounded-full cloud-card">
          Onboarding {step} of 5
        </span>
      </header>

      <main className="w-full max-w-[440px] z-10 flex flex-col items-center gap-6 pt-12 pb-8">
        <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        <div className="text-center">
          <h1 className="font-display text-xl font-extrabold text-primary">
            {stageLabel}
          </h1>
        </div>

        {/* STEP 1: WALLETS */}
        {step === 1 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-6">
            <p className="font-body text-xs text-on-surface-variant text-center">
              To protect your money, Salio needs to know where it lives. This
              tracks your actual liquid cash balances so you never accidentally
              spend rent money on a weekend plan.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Do you use M-Pesa?
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setUsesMpesa(true)}
                  className={`flex-1 h-12 rounded-full font-display font-bold text-sm transition-all ${
                    usesMpesa === true
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsesMpesa(false);
                    setSmsText("");
                    setMpesaBalance("");
                    setParseNotice(null);
                  }}
                  className={`flex-1 h-12 rounded-full font-display font-bold text-sm transition-all ${
                    usesMpesa === false
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-low text-on-surface-variant"
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            {usesMpesa && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Paste your latest M-Pesa balance SMS
                </label>
                <textarea
                  value={smsText}
                  onChange={(e) => setSmsText(e.target.value)}
                  placeholder="e.g. ...New M-PESA balance is Ksh486.26..."
                  rows={3}
                  className="w-full px-5 py-3 rounded-2xl border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm"
                />
                <p className="text-[11px] text-on-surface-variant">
                  Balance fills in automatically as you paste — no need to click
                  anything.
                </p>
                {parseNotice && (
                  <p className="text-xs text-error font-semibold">
                    {parseNotice}
                  </p>
                )}
                <div className="space-y-1 pt-1">
                  <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    M-Pesa Balance (KES)
                  </label>
                  <input
                    type="number"
                    value={mpesaBalance}
                    onChange={(e) => setMpesaBalance(e.target.value)}
                    className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Bank Balance (KES)
              </label>
              <input
                type="number"
                value={bankBalance}
                onChange={(e) => setBankBalance(e.target.value)}
                className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            <button
              type="button"
              disabled={usesMpesa === null}
              onClick={() => setStep(2)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg disabled:opacity-50 disabled:pointer-events-none"
            >
              Continue to Commitments{" "}
              <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 2: BILLS */}
        {step === 2 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-5">
            <p className="font-body text-xs text-on-surface-variant text-center">
              Living alone means bills don&apos;t wait. Logging your rent,
              utilities, or fees now locks this cash away from your daily
              spending balance so you never face a mid-semester crisis.
            </p>

            {bills.map((bill, idx) => (
              <div
                key={idx}
                className="bg-surface-container-low p-4 rounded-xl inner-sunken space-y-2 relative"
              >
                {bills.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBill(idx)}
                    className="absolute top-3 right-3 text-on-surface-variant hover:text-error"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <input
                  type="text"
                  placeholder="e.g. Rent, Electricity, Tuition"
                  value={bill.name}
                  onChange={(e) => updateBill(idx, { name: e.target.value })}
                  className="w-full h-11 px-4 pr-8 rounded-full border-none bg-surface focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Amount (KES)"
                    value={bill.amountOwed}
                    onChange={(e) =>
                      updateBill(idx, { amountOwed: e.target.value })
                    }
                    className="w-full h-11 px-4 rounded-full border-none bg-surface focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm"
                  />
                  <DatePicker
                    value={bill.dueDate}
                    onChange={(iso: any) => updateBill(idx, { dueDate: iso })}
                    label="Due Date"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addBill}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-full border border-dashed border-outline-variant text-on-surface-variant text-sm font-semibold hover:border-primary hover:text-primary transition-colors"
            >
              <Plus size={16} /> Add Another Bill/Fee
            </button>

            <button
              type="button"
              onClick={() => setStep(3)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg"
            >
              Save & Build Safety Net{" "}
              <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 3: EMERGENCY FUND */}
        {step === 3 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-5">
            <p className="font-body text-xs text-on-surface-variant text-center">
              A broken laptop screen or a sudden medical emergency can
              completely ruin your semester. Setting up a dedicated emergency
              pot keeps you safe without relying on high-interest digital loan
              apps.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                What is your Emergency Fund Goal?
              </label>
              <input
                type="number"
                placeholder="25000"
                value={emergencyGoal}
                onChange={(e) => setEmergencyGoal(e.target.value)}
                className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                How much of this do you have saved right now?
              </label>
              <input
                type="number"
                placeholder="15000"
                value={emergencySaved}
                onChange={(e) => setEmergencySaved(e.target.value)}
                className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            {n(emergencyGoal) > 0 && (
              <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className="h-full bg-tertiary transition-all duration-300 ease-out"
                  style={{
                    width: `${Math.min(100, (n(emergencySaved) / n(emergencyGoal)) * 100)}%`,
                  }}
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setStep(4)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg"
            >
              Let&apos;s Bill In the Past{" "}
              <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 4: LOANS */}
        {step === 4 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-5">
            <p className="font-body text-xs text-on-surface-variant text-center">
              Borrowing happens. Tracking exactly what you owe friends, family,
              or digital lending apps keeps you accountable and reduces money
              stress.
            </p>

            {loans.map((loan, idx) => (
              <div
                key={idx}
                className="bg-surface-container-low p-4 rounded-xl inner-sunken space-y-2 relative"
              >
                {loans.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLoan(idx)}
                    className="absolute top-3 right-3 text-on-surface-variant hover:text-error"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <input
                  type="text"
                  placeholder="e.g. M-Shwari, Tala, John"
                  value={loan.lender}
                  onChange={(e) => updateLoan(idx, { lender: e.target.value })}
                  className="w-full h-11 px-4 pr-8 rounded-full border-none bg-surface focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Total Borrowed"
                    value={loan.amountBorrowed}
                    onChange={(e) =>
                      updateLoan(idx, { amountBorrowed: e.target.value })
                    }
                    className="w-full h-11 px-4 rounded-full border-none bg-surface focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Already Repaid"
                    value={loan.amountRepaid}
                    onChange={(e) =>
                      updateLoan(idx, { amountRepaid: e.target.value })
                    }
                    className="w-full h-11 px-4 rounded-full border-none bg-surface focus:ring-2 focus:ring-primary outline-none font-body text-on-surface text-sm"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addLoan}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-full border border-dashed border-outline-variant text-on-surface-variant text-sm font-semibold hover:border-primary hover:text-primary transition-colors"
            >
              <Plus size={16} /> Add Another Loan
            </button>

            <button
              type="button"
              onClick={() => setStep(5)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg"
            >
              Secure My Safety Net{" "}
              <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 5: OUTINGS & REWARDS */}
        {step === 5 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-5">
            <p className="font-body text-xs text-on-surface-variant text-center">
              Uni life isn&apos;t just about surviving — it&apos;s about
              thriving. Setting an outing cap lets you party completely
              guilt-free. Adding a target price goal lets you save up for your
              milestone rewards step-by-step.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                Monthly Outing / Plot Limit
              </label>
              <input
                type="number"
                placeholder="3000"
                value={outingLimit}
                onChange={(e) => setOutingLimit(e.target.value)}
                className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                What are you saving up for?
              </label>
              <input
                type="text"
                placeholder="e.g. iPhone 16, iPad, New Sneakers..."
                value={rewardName}
                onChange={(e) => setRewardName(e.target.value)}
                className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            {rewardName.trim() !== "" && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Target Price Goal
                </label>
                <input
                  type="number"
                  value={rewardGoal}
                  onChange={(e) => setRewardGoal(e.target.value)}
                  className="w-full h-12 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
                />
              </div>
            )}

            {error && (
              <p className="text-xs text-error font-semibold text-center">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleFinish}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg disabled:opacity-50 disabled:pointer-events-none"
            >
              {submitting
                ? "Launching Salio..."
                : "Finish Onboarding & Launch Salio"}{" "}
              <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
