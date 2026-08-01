"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, Send } from "lucide-react";
import { formatKES } from "@/lib/format";

const QUICK_AMOUNTS = [100, 200, 500, 1000];

export default function SafetySaveActions({
  categoryId,
}: {
  categoryId: number;
}) {
  const router = useRouter();
  const [customAmount, setCustomAmount] = useState("");
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave(amount: number, saveLabel?: string) {
    if (amount <= 0 || loading) return;

    setLoading(true);
    try {
      const res = await fetch("/api/safety", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          categoryId,
          amount: String(amount),
          label: saveLabel || `Quick save +KES ${amount}`,
        }),
      });

      if (res.ok) {
        setCustomAmount("");
        setLabel("");
        router.refresh();
      }
    } catch (error) {
      console.error("Failed to save:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full flex flex-col justify-between h-full space-y-4">
      {/* Mascot Advice Box */}
      <div className="bg-surface-container-lowest/80 backdrop-blur-sm rounded-xl p-4 text-xs md:text-sm font-medium text-on-surface leading-relaxed shadow-sm">
        &quot;Every coin counts! Save what you can today to keep tomorrow
        stress-free.&quot;
      </div>

      {/* Quick Save Buttons */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-on-secondary-container block text-center">
          Quick Save
        </span>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              disabled={loading}
              onClick={() => handleSave(amt, `Quick save +KES ${amt}`)}
              className="jelly-button rounded-xl bg-surface-container-lowest border border-outline-variant py-2 text-xs font-mono font-bold text-on-surface hover:bg-primary-container hover:text-on-primary-container transition-colors disabled:opacity-50"
            >
              +{formatKES(amt)}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Amount Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(Number(customAmount), label.trim() || "Custom deposit");
        }}
        className="space-y-2 pt-2 border-t border-outline-variant/60"
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-on-secondary-container block text-center">
          Custom Deposit
        </span>
        <input
          type="number"
          min="1"
          placeholder="Amount (KES)"
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
          disabled={loading}
          className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant px-3 py-2 text-xs text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <input
          type="text"
          placeholder="Label (e.g. Spare change)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          disabled={loading}
          className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant px-3 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={loading || !customAmount || Number(customAmount) <= 0}
          className="w-full jelly-button flex items-center justify-center gap-1.5 rounded-pill bg-secondary px-4 py-2.5 text-xs font-semibold text-on-secondary disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <>
              <Send size={14} />
              Save Custom Amount
            </>
          )}
        </button>
      </form>
    </div>
  );
}
