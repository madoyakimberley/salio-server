"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { obligations } from "@/db/schema";
import { Lock, CheckCircle, Loader2, CreditCard } from "lucide-react";

export default function BillActions({
  bill,
}: {
  bill: typeof obligations.$inferSelect;
}) {
  const router = useRouter();
  const [locking, setLocking] = useState(false);
  const [paying, setPaying] = useState(false);

  async function handleLock() {
    setLocking(true);
    const res = await api.lockBill(bill.id);
    if (res.ok) {
      router.refresh();
    } else {
      alert(res.error || "Failed to lock funds");
    }
    setLocking(false);
  }

  async function handlePay() {
    setPaying(true);
    const res = await api.payBill(bill.id);
    if (res.ok) {
      router.refresh();
    } else {
      alert(res.error || "Failed to record payment");
    }
    setPaying(false);
  }

  if (bill.isPaid) {
    return (
      <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full w-fit">
        <CheckCircle size={14} />
        <span>Paid</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 mt-3">
      {!bill.isLocked ? (
        <button
          onClick={handleLock}
          disabled={locking || paying}
          className="jelly-button flex-1 flex items-center justify-center gap-1.5 rounded-pill bg-tertiary-container text-on-tertiary-container px-3 py-2 text-xs font-bold hover:opacity-90 disabled:opacity-50"
        >
          {locking ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <>
              <Lock size={13} />
              <span>Secure Funds</span>
            </>
          )}
        </button>
      ) : (
        <div className="flex-1 flex items-center justify-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 py-1.5 px-3 rounded-full">
          <Lock size={12} />
          <span>Secured</span>
        </div>
      )}

      <button
        onClick={handlePay}
        disabled={paying || locking}
        className="jelly-button flex-1 flex items-center justify-center gap-1.5 rounded-pill bg-primary text-on-primary px-3 py-2 text-xs font-bold hover:opacity-95 disabled:opacity-50"
      >
        {paying ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <>
            <CreditCard size={13} />
            <span>Pay Now</span>
          </>
        )}
      </button>
    </div>
  );
}
