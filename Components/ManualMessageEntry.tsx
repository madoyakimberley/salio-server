"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { parseMpesaMessage } from "@/lib/parseMpesaMessage";

export default function ManualMessageEntry() {
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<{
    amount: string;
    counterparty: string;
    item: string;
    balance: string;
    code: string;
  } | null>(null);
  const [source, setSource] = useState<"mpesa" | "bank">("mpesa");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  function handleParse() {
    if (!raw.trim()) return;
    setParsed(parseMpesaMessage(raw));
  }

  async function handleSave() {
    if (!parsed?.amount) return;
    setSaving(true);
    await fetch("/api/pending-entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...parsed, source, rawMessage: raw }),
    });
    setSaving(false);
    setRaw("");
    setParsed(null);
    router.refresh();
  }

  return (
    <div className="rounded-bubble bg-surface-container-lowest cloud-card p-5 space-y-3">
      <h3 className="font-semibold text-sm">Paste a transaction message</h3>
      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="Paste your M-Pesa or bank SMS here…"
        rows={3}
        className="w-full rounded-bubble px-3 py-2 bg-surface-container border border-outline-variant text-sm"
      />
      <div className="flex gap-2">
        <select
          value={source}
          onChange={(e) => setSource(e.target.value as "mpesa" | "bank")}
          className="rounded-bubble px-3 py-2 bg-surface-container border border-outline-variant text-sm"
        >
          <option value="mpesa">M-Pesa</option>
          <option value="bank">Bank</option>
        </select>
        <button
          onClick={handleParse}
          className="jelly-button rounded-full bg-secondary-container text-on-secondary-container px-4 py-2 text-sm font-semibold"
        >
          Parse
        </button>
      </div>

      {parsed && (
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant">
          <input
            value={parsed.amount}
            onChange={(e) => setParsed({ ...parsed, amount: e.target.value })}
            placeholder="Amount"
            className="rounded-bubble px-3 py-2 bg-surface-container border border-outline-variant text-sm"
          />
          <input
            value={parsed.item}
            onChange={(e) => setParsed({ ...parsed, item: e.target.value })}
            placeholder="What was it for"
            className="rounded-bubble px-3 py-2 bg-surface-container border border-outline-variant text-sm"
          />
          <input
            value={parsed.counterparty}
            onChange={(e) =>
              setParsed({ ...parsed, counterparty: e.target.value })
            }
            placeholder="Merchant / who"
            className="rounded-bubble px-3 py-2 bg-surface-container border border-outline-variant text-sm"
          />
          <input
            value={parsed.balance}
            onChange={(e) => setParsed({ ...parsed, balance: e.target.value })}
            placeholder="New balance (optional)"
            className="rounded-bubble px-3 py-2 bg-surface-container border border-outline-variant text-sm"
          />
          <button
            onClick={handleSave}
            disabled={saving || !parsed.amount}
            className="col-span-2 jelly-button rounded-full bg-primary text-on-primary py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {saving ? "Saving…" : "Add to Review Queue"}
          </button>
        </div>
      )}
    </div>
  );
}
