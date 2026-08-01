"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Loader2, X } from "lucide-react";

export default function AddBudgetCategoryModal() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [amountAllocated, setAmountAllocated] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amountAllocated || Number(amountAllocated) <= 0) {
      setError("Please enter a valid monthly allocation.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "monthly",
          name: name.trim(),
          amountAllocated: String(amountAllocated),
          month: new Date().toISOString().slice(0, 7), // e.g. "2026-08"
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to add category.");
      }

      setName("");
      setAmountAllocated("");
      setIsOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="jelly-button flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-xs font-bold text-on-primary hover:opacity-95 transition-opacity"
      >
        <PlusCircle size={15} />
        Add Category
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-display font-bold text-lg text-on-surface">
                New Budget Allocation
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Food & Drinks, Transport, Printing"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Monthly Limit (KES)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="6000"
                  value={amountAllocated}
                  onChange={(e) => setAmountAllocated(e.target.value)}
                  className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2 text-sm font-mono text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {error && (
                <p className="text-xs text-error font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full jelly-button flex items-center justify-center gap-2 rounded-pill bg-primary py-3 text-sm font-bold text-on-primary disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  "Create Allocation"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
