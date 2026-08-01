"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Plus, Loader2, X } from "lucide-react";

export default function AddBillModal() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [type, setType] = useState("bill");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !amount) return;

    setLoading(true);
    const res = await api.createBill({
      name,
      amountOwed: Number(amount),
      dueDate: dueDate || undefined,
      type,
    });

    if (res.ok) {
      setIsOpen(false);
      setName("");
      setAmount("");
      setDueDate("");
      router.refresh();
    } else {
      alert(res.error || "Failed to add obligation.");
    }
    setLoading(false);
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full h-full min-h-[160px] rounded-2xl border-2 border-dashed border-outline-variant hover:border-primary bg-surface-container/30 hover:bg-surface-container/60 transition-all flex flex-col items-center justify-center p-6 text-center group"
      >
        <div className="w-12 h-12 rounded-full bg-primary-container group-hover:scale-110 transition-transform flex items-center justify-center text-on-primary-container mb-2">
          <Plus size={24} />
        </div>
        <span className="font-display font-bold text-xs uppercase tracking-wider text-on-surface-variant group-hover:text-primary">
          Add New Obligation
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest cloud-card p-6 border border-outline-variant space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-display font-bold text-lg text-on-surface">
                New Obligation / Bill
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
                  Bill Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hostel Rent, Wi-Fi, Spotify"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                    Amount (KES)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="2500"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2 text-sm font-mono text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                    Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="bill">Fixed Bill</option>
                    <option value="subscription">Subscription</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl bg-surface-container border border-outline-variant px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full jelly-button flex items-center justify-center gap-2 rounded-pill bg-primary py-3 text-sm font-bold text-on-primary disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  "Save Obligation"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
