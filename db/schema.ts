import {
  mysqlTable,
  varchar,
  int,
  decimal,
  date,
  mysqlEnum,
  timestamp,
  boolean,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// ----------------------------------------------------------------------
// Tables
// ----------------------------------------------------------------------

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  pinHash: varchar("pin_hash", { length: 255 }),
  theme: mysqlEnum("theme", ["light", "dark"]).notNull().default("dark"),
  role: mysqlEnum("role", ["user", "admin"]).notNull().default("user"),
  onboardingComplete: boolean("onboarding_complete").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const accounts = mysqlTable("accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  type: mysqlEnum("type", ["mpesa", "bank"]).notNull(),
  balance: decimal("balance", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const income = mysqlTable("income", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  sourceType: varchar("source_type", { length: 50 }).notNull(),
  sourceTitle: varchar("source_title", { length: 255 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  dateReceived: date("date_received").notNull(),
  note: varchar("note", { length: 255 }),
});

export const obligations = mysqlTable("obligations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  type: mysqlEnum("type", ["fees", "bill", "subscription"]).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  amountOwed: decimal("amount_owed", { precision: 10, scale: 2 }).notNull(),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).default("0"),
  dueDate: date("due_date"),
  paymentMethod: varchar("payment_method", { length: 50 }),
  isPaid: boolean("is_paid").default(false),
  isLocked: boolean("is_locked").notNull().default(false),
  lockedAmount: decimal("locked_amount", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  receiptUrl: varchar("receipt_url", { length: 500 }),
});

export const budgetCategories = mysqlTable("budget_categories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  type: mysqlEnum("type", [
    "need",
    "want",
    "saving",
    "spoiling",
    "outing",
    "emergency",
    "target_goal",
  ]).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  amountAllocated: decimal("amount_allocated", {
    precision: 10,
    scale: 2,
  }).default("0"),
  amountSpent: decimal("amount_spent", { precision: 10, scale: 2 }).default(
    "0",
  ),
  goalAmount: decimal("goal_amount", { precision: 10, scale: 2 }),
  month: varchar("month", { length: 7 }),
});

export const loans = mysqlTable("loans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  name: varchar("name", { length: 100 }).notNull(),
  lender: varchar("lender", { length: 100 }).notNull(),
  amountBorrowed: decimal("amount_borrowed", {
    precision: 10,
    scale: 2,
  }).notNull(),
  amountRepaid: decimal("amount_repaid", { precision: 10, scale: 2 }).default(
    "0",
  ),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 })
    .notNull()
    .default("0"),
  status: mysqlEnum("status", ["active", "paid"]).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pendingEntries = mysqlTable("pending_entries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  item: varchar("item", { length: 150 }),
  source: mysqlEnum("source", ["mpesa", "bank"]).notNull(),
  code: varchar("code", { length: 50 }),
  counterparty: varchar("counterparty", { length: 150 }),
  rawMessage: varchar("raw_message", { length: 500 }),
  capturedAt: timestamp("captured_at").defaultNow(),
  categorized: boolean("categorized").default(false),
});

export const savingsLog = mysqlTable("savings_log", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id")
    .notNull()
    .references(() => users.id),
  categoryId: int("category_id").references(() => budgetCategories.id),
  label: varchar("label", { length: 100 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// ----------------------------------------------------------------------
// Relations
// ----------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  incomes: many(income),
  obligations: many(obligations),
  budgetCategories: many(budgetCategories),
  loans: many(loans),
  pendingEntries: many(pendingEntries),
  savingsLog: many(savingsLog),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const incomeRelations = relations(income, ({ one }) => ({
  user: one(users, { fields: [income.userId], references: [users.id] }),
}));

export const obligationsRelations = relations(obligations, ({ one }) => ({
  user: one(users, { fields: [obligations.userId], references: [users.id] }),
}));

export const budgetCategoriesRelations = relations(
  budgetCategories,
  ({ one, many }) => ({
    user: one(users, {
      fields: [budgetCategories.userId],
      references: [users.id],
    }),
    savingsLog: many(savingsLog),
  }),
);

export const loansRelations = relations(loans, ({ one }) => ({
  user: one(users, { fields: [loans.userId], references: [users.id] }),
}));

export const pendingEntriesRelations = relations(pendingEntries, ({ one }) => ({
  user: one(users, { fields: [pendingEntries.userId], references: [users.id] }),
}));

export const savingsLogRelations = relations(savingsLog, ({ one }) => ({
  user: one(users, { fields: [savingsLog.userId], references: [users.id] }),
  category: one(budgetCategories, {
    fields: [savingsLog.categoryId],
    references: [budgetCategories.id],
  }),
}));
