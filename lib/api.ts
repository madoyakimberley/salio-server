const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

async function request<T>(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
    credentials: "include",
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      ok: false as const,
      data: null,
      error:
        data?.error?.formErrors?.[0] ?? data?.error ?? "Something went wrong",
    };
  }
  return { ok: true as const, data: data as T, error: null };
}

export const api = {
  // Auth & Onboarding
  login: (body: { email: string; password: string; passcode: string }) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  signup: (body: {
    email: string;
    name: string;
    password: string;
    passcode: string;
    theme: "light" | "dark";
  }) =>
    request("/api/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  onboarding: (body: {
    accounts: { mpesaBalance: number; bankBalance: number };
    bills: { name: string; amountOwed: number; dueDate: string }[];
    emergency: { goalAmount: number; savedAmount: number };
    loans: { lender: string; amountBorrowed: number; amountRepaid: number }[];
    rewards: {
      outingLimit: number;
      rewardName: string | null;
      rewardGoal: number | null;
    };
  }) =>
    request("/api/onboarding", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // Obligations / Bills API
  lockBill: (id: number) =>
    request<{ ok: boolean }>(`/api/bills/${id}/lock`, { method: "PATCH" }),

  payBill: (id: number) =>
    request<{ ok: boolean }>(`/api/bills/${id}/pay`, { method: "PATCH" }),

  createBill: (body: {
    name: string;
    amountOwed: number;
    dueDate?: string;
    type?: string;
    paymentMethod?: string;
  }) =>
    request<{ ok: boolean }>("/api/bills", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updateBill: (id: number, body: Record<string, any>) =>
    request<{ ok: boolean }>(`/api/bills/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  deleteBill: (id: number) =>
    request<{ ok: boolean }>(`/api/bills/${id}`, { method: "DELETE" }),

  // Budgets API
  logSpend: (id: number, amount: number) =>
    request<{ ok: boolean }>(`/api/budgets/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ amount }),
    }),

  addBudgetCategory: (body: {
    type: string;
    name: string;
    amountAllocated: string;
    month: string;
  }) =>
    request<{ ok: boolean }>("/api/budgets", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
