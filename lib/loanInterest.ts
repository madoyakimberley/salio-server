export function calculateOwedWithInterest(
  borrowed: number,
  repaid: number,
  annualRatePct: number,
  createdAt: Date,
): { owedNow: number; accruedInterest: number } {
  const yearsElapsed =
    (Date.now() - createdAt.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  const accruedInterest = borrowed * (annualRatePct / 100) * yearsElapsed;
  const owedNow = Math.max(borrowed + accruedInterest - repaid, 0);
  return { owedNow, accruedInterest };
}
