import { formatKES } from "@/lib/format";

export default function DueBanner({
  bills,
}: {
  bills: { id: number; name: string; amountOwed: string; daysLeft: number }[];
}) {
  if (bills.length === 0) return null;

  return (
    <div className="rounded-bubble bg-error-container text-on-error-container p-4 mb-4 space-y-2">
      <div className="font-semibold text-sm">
        {bills.some((b) => b.daysLeft < 0)
          ? "Overdue bills need attention"
          : "Bills due soon"}
      </div>
      {bills.map((b) => (
        <div key={b.id} className="flex justify-between text-sm">
          <span>{b.name}</span>
          <span className="font-mono">
            {formatKES(Number(b.amountOwed))} ·{" "}
            {b.daysLeft < 0
              ? `${Math.abs(b.daysLeft)}d overdue`
              : b.daysLeft === 0
                ? "due today"
                : `${b.daysLeft}d left`}
          </span>
        </div>
      ))}
    </div>
  );
}
