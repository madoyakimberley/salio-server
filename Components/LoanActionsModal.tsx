"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatKES } from "@/lib/format";
import { Loader2, CheckCircle2, DollarSign, X } from "lucide-react";

export default function LoanActionsModal({
  loanId,
  loanName,
  remainingAmount,
}: {
  loanId: number;
  loanName: string;
  remainingAmount: number;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRepay(e: React.FormEvent) {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError("Please enter a valid repayment amount.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/loans/${loanId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: numAmount }),
      });

      if (!res.ok) {
        throw new Error("Failed to record repayment.");
      }

      setAmount("");
      setIsOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="jelly-button rounded-pill bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:opacity-95 transition-opacity"
      >
        Repay / Pay Off
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-display font-bold text-lg text-on-surface">
                Repay: {loanName}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-xl bg-surface-container p-3 text-xs flex justify-between items-center">
              <span className="text-on-surface-variant">
                Remaining Balance:
              </span>
              <span className="font-mono font-bold text-sm text-primary">
                {formatKES(remainingAmount)}
              </span>
            </div>

            <form onSubmit={handleRepay} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Repayment Amount (KES)
                </label>
                <input
                  type="number"
                  min="1"
                  max={remainingAmount}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Max: ${remainingAmount}`}
                  required
                  className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2.5 text-sm font-mono text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {error && (
                <p className="text-xs text-error font-medium">{error}</p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAmount(String(remainingAmount))}
                  className="flex-1 rounded-pill bg-secondary-container py-2.5 text-xs font-bold text-on-secondary-container hover:opacity-90"
                >
                  Pay Full Balance
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 jelly-button flex items-center justify-center gap-1.5 rounded-pill bg-primary py-2.5 text-xs font-bold text-on-primary disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      Confirm Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
