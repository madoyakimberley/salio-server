// Components/AppShell.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Wallet,
  Landmark,
  Receipt,
  ShieldCheck,
  ArrowLeftRight,
  Bell,
  Settings,
  Plus,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { LogoutButton } from "./LogoutButton";

const SIDEBAR_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  {
    href: "/dashboard/transactions",
    label: "Transactions",
    icon: ArrowLeftRight,
  },
  { href: "/dashboard/budgets", label: "Budgets", icon: Wallet },
  { href: "/dashboard/loans", label: "Loans", icon: Landmark },
  { href: "/dashboard/bills", label: "Bills", icon: Receipt },
  { href: "/dashboard/safety", label: "Safety", icon: ShieldCheck },
] as const;

// Mobile bottom nav stays at 5 — Transactions is reachable there via the
// dashboard's "Uncategorized Entries →" link instead of a 6th tab.
const MOBILE_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/dashboard/budgets", label: "Budgets", icon: Wallet },
  { href: "/dashboard/loans", label: "Loans", icon: Landmark },
  { href: "/dashboard/bills", label: "Bills", icon: Receipt },
  { href: "/dashboard/safety", label: "Safety", icon: ShieldCheck },
] as const;

export function AppShell({
  children,
  userName,
  notificationCount = 0,
}: {
  children: React.ReactNode;
  userName: string;
  notificationCount?: number;
}) {
  const pathname = usePathname();
  const initials = userName.trim().charAt(0).toUpperCase() || "S";

  return (
    <div className="min-h-screen bg-background text-on-background md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col md:border-r md:border-outline-variant md:bg-surface-container-low md:px-5 md:py-6">
        <div className="mb-8 flex items-center gap-2 px-2">
          <span className="font-display text-xl font-semibold text-primary">
            Salio
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {SIDEBAR_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-pill px-4 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                <Icon size={18} strokeWidth={2} />
                {label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/dashboard/expenses/new"
          className="jelly-button mt-6 flex items-center justify-center gap-2 rounded-pill bg-primary px-4 py-3 text-sm font-semibold text-on-primary"
        >
          <Plus size={16} />
          Add Expense
        </Link>

        <div className="cloud-card mt-4 rounded-md bg-surface-container-high px-4 py-3 text-xs text-on-surface-variant">
          <p className="font-semibold text-on-surface">Financial Warrior!</p>
          <p>Ready to save today?</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 px-2">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard/settings"
              className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-on-surface"
            >
              <Settings size={16} />
              Settings
            </Link>
            <ThemeToggle />
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Mobile header */}
      <header className="glass sticky top-0 z-20 flex items-center justify-between border-b border-outline-variant bg-surface-container-low/90 px-4 py-3 md:hidden">
        <span className="font-display text-lg font-semibold text-primary">
          Salio
        </span>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/dashboard/transactions"
            aria-label="Transactions"
            className="relative"
          >
            <Bell size={20} />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-[10px] text-on-error">
                {notificationCount}
              </span>
            )}
          </Link>
          <LogoutButton variant="icon" />
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-primary">
            {initials}
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 md:ml-64 md:px-10 md:py-10">
        {children}
      </main>

      {/* Mobile bottom nav — 5 items */}
      <nav className="glass fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-outline-variant bg-surface-container-low py-2 md:hidden">
        {MOBILE_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                active ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
