"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({
  variant = "sidebar",
}: {
  variant?: "sidebar" | "icon";
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (variant === "icon") {
    return (
      <button
        onClick={logout}
        disabled={loading}
        aria-label="Log out"
        className="text-on-surface-variant hover:text-error disabled:opacity-50"
      >
        <LogOut size={20} />
      </button>
    );
  }

  return (
    <button
      onClick={logout}
      disabled={loading}
      className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-error disabled:opacity-50"
    >
      <LogOut size={16} />
      {loading ? "Logging out…" : "Log out"}
    </button>
  );
}
