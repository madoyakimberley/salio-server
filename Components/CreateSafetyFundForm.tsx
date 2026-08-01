"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Loader2, PlusCircle } from "lucide-react";

export default function CreateSafetyFundForm() {
  const router = useRouter();
  const [name, setName] = useState("The Crash Pad");
  const [targetAmount, setTargetAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!targetAmount || Number(targetAmount) <= 0) {
      setError("Please enter a valid target amount.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/safety", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          name: name.trim() || "Emergency Fund",
          targetAmount: String(targetAmount),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create safety fund.");
      }

      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-4 max-w-sm mx-auto text-left"
    >
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
          Fund Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g., The Crash Pad"
          className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
          Target Goal (KES)
        </label>
        <input
          type="number"
          min="1"
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
          required
          placeholder="25000"
          className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant px-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary font-mono"
        />
      </div>

      {error && (
        <p className="text-xs text-error text-center font-medium">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full jelly-button flex items-center justify-center gap-2 rounded-pill bg-primary px-5 py-3 text-sm font-semibold text-on-primary disabled:opacity-50"
      >
        {loading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <PlusCircle size={18} />
        )}
        Create Safety Fund
      </button>
    </form>
  );
}
