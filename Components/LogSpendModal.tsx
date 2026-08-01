"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatKES } from "@/lib/format";
import { Loader2, Plus, X, Receipt } from "lucide-react";

export default function LogSpendModal({
  categoryId,
  categoryName,
  allocated,
  spent,
}: {
  categoryId: number;
  categoryName: string;
  allocated: number;
  spent: number;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const remaining = Math.max(allocated - spent, 0);

  async function handleLogSpend(e: React.FormEvent) {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError("Please enter a valid expense amount.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/budgets/${categoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: numAmount }),
      });

      if (!res.ok) {
        throw new Error("Failed to log expense.");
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
        className="jelly-button flex items-center gap-1 rounded-pill bg-surface-container-high px-3 py-1.5 text-xs font-bold text-on-surface hover:bg-primary-container hover:text-on-primary-container transition-colors"
      >
        <Plus size={14} />
        Log Spend
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-display font-bold text-lg text-on-surface flex items-center gap-2">
                <Receipt size={18} className="text-primary" />
                Spend: {categoryName}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-xl bg-surface-container p-3 text-xs flex justify-between items-center">
              <span className="text-on-surface-variant">Remaining Budget:</span>
              <span className="font-mono font-bold text-sm text-primary">
                {formatKES(remaining)}
              </span>
            </div>

            <form onSubmit={handleLogSpend} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Amount Spent (KES)
                </label>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 350"
                  required
                  className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2.5 text-sm font-mono text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {error && (
                <p className="text-xs text-error font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full jelly-button flex items-center justify-center gap-1.5 rounded-pill bg-primary py-3 text-xs font-bold text-on-primary disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Record Expense"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
