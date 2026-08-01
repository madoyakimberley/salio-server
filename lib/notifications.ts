import { db } from "@/db";
import { obligations } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function getDueSoonBills(userId: number) {
  const rows = await db
    .select()
    .from(obligations)
    .where(and(eq(obligations.userId, userId), eq(obligations.isPaid, false)));
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  return rows
    .map((b) => {
      if (!b.dueDate) return null;
      const due = new Date(b.dueDate);
      const daysLeft = Math.ceil((due.getTime() - now.getTime()) / 86400000);
      return { ...b, daysLeft };
    })
    .filter((b): b is NonNullable<typeof b> => b !== null && b.daysLeft <= 2);
}
