"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatKES } from "@/lib/format";

export default function TransactionReview({
  entry,
  categories,
  suggested,
}: {
  entry: {
    id: number;
    amount: string;
    counterparty: string | null;
    source: string;
  };
  categories: { id: number; name: string }[];
  suggested: string;
}) {
  const matched = categories.find((c) => c.name === suggested);
  const [categoryId, setCategoryId] = useState<number | undefined>(matched?.id);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function confirm() {
    if (!categoryId) return;
    setLoading(true);
    await fetch(`/api/pending-entries/${entry.id}/confirm`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-bubble bg-surface-container px-3 py-2">
          <div className="text-[10px] uppercase text-on-surface-variant">
            Amount
          </div>
          <div className="font-mono font-semibold">
            {formatKES(Number(entry.amount))}
          </div>
        </div>
        <div className="rounded-bubble bg-surface-container px-3 py-2">
          <div className="text-[10px] uppercase text-on-surface-variant">
            Wallet
          </div>
          <div className="font-semibold capitalize">{entry.source}</div>
        </div>
      </div>

      <select
        value={categoryId ?? ""}
        onChange={(e) => setCategoryId(Number(e.target.value))}
        className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant text-sm"
      >
        <option value="" disabled>
          Choose category
        </option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <button
        onClick={confirm}
        disabled={loading || !categoryId}
        className="jelly-button w-full rounded-full bg-primary text-on-primary py-2.5 text-sm font-semibold disabled:opacity-50"
      >
        {loading ? "Updating…" : "Confirm & Update Balance"}
      </button>
    </div>
  );
}
