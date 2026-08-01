// lib/insights.ts
import { formatKES } from "./format";

/**
 * Builds an encouraging, name-specific message based on how far along the
 * user's active target_goal is. Tiers per product spec:
 *   0–30%   -> push them to start/keep going
 *   31–70%  -> nudge them to prioritize saving over spending
 *   71–99%  -> push them to finish the last stretch
 *   100%    -> celebrate + point them at the next goal
 * Returns generic "set a goal" copy only when there's genuinely no goal to
 * reference — never a placeholder number.
 */
export function buildSavingsInsight({
  firstName,
  goalName,
  goalTarget,
  goalAllocated,
  goalPct,
}: {
  firstName: string;
  goalName: string | null;
  goalTarget: number;
  goalAllocated: number;
  goalPct: number;
}): string {
  if (!goalName || goalTarget <= 0) {
    return `${firstName}, you don't have a savings goal set yet — pick something you actually want and start putting money toward it this month.`;
  }

  const remaining = Math.max(goalTarget - goalAllocated, 0);

  if (goalPct >= 100) {
    return `${firstName}, ${goalName} is fully funded — ${formatKES(
      goalTarget,
    )} saved. Time to pick your next goal and keep the streak going.`;
  }

  if (goalPct >= 71) {
    return `${firstName}, you're ${Math.round(
      goalPct,
    )}% of the way to ${goalName} — just ${formatKES(
      remaining,
    )} left. Don't stop now, you're almost there.`;
  }

  if (goalPct >= 31) {
    return `${firstName}, ${goalName} is ${Math.round(
      goalPct,
    )}% funded. This might be the week to skip an extra outing and put that toward it instead of spending it.`;
  }

  if (goalPct > 0) {
    return `${firstName}, you've saved ${Math.round(
      goalPct,
    )}% toward ${goalName} so far. Small deposits add up — keep the momentum going.`;
  }

  return `${firstName}, ${goalName} is at ${Math.round(
    goalPct,
  )}% right now — let's get it moving. Put something toward it this week to build momentum.`;
}
