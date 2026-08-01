"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function QuickSaveButtons({
  categoryId,
}: {
  categoryId: number;
}) {
  const [customAmount, setCustomAmount] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function save(amount: number, label: string) {
    setSaving(true);
    await fetch("/api/safety", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", categoryId, amount, label }),
    });
    setSaving(false);
    setShowCustom(false);
    setCustomAmount("");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={() => save(50, "Quick save")}
        disabled={saving}
        className="jelly-button rounded-full bg-primary text-on-primary py-3 font-semibold disabled:opacity-50"
      >
        Save KES 50
      </button>

      {!showCustom ? (
        <button
          onClick={() => setShowCustom(true)}
          className="rounded-full bg-secondary-container text-on-secondary-container py-3 font-semibold"
        >
          Custom Save
        </button>
      ) : (
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="Amount"
            className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant"
            autoFocus
          />
          <button
            onClick={() =>
              customAmount && save(Number(customAmount), "Custom save")
            }
            disabled={saving || !customAmount}
            className="rounded-full bg-primary text-on-primary px-4 disabled:opacity-50"
          >
            Go
          </button>
        </div>
      )}
    </div>
  );
}
