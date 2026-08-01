"use client";
import { useState } from "react";

function useSubmit(url: string) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  async function submit(body: object, onDone?: () => void) {
    setStatus("saving");
    setError("");
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setStatus("done");
      onDone?.();
      setTimeout(() => setStatus("idle"), 2000);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong");
      setStatus("error");
    }
  }

  return { submit, status, error };
}

export function ChangePinForm() {
  const { submit, status, error } = useSubmit("/api/auth/pin");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPin, setNewPin] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit({ currentPassword, newPin }, () => {
          setCurrentPassword("");
          setNewPin("");
        });
      }}
      className="rounded-bubble bg-surface-container p-4 space-y-3"
    >
      <h2 className="font-semibold">Change PIN</h2>
      <input
        type="password"
        placeholder="Current password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        required
        className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant"
      />
      <input
        type="password"
        inputMode="numeric"
        placeholder="New 4–6 digit PIN"
        value={newPin}
        onChange={(e) => setNewPin(e.target.value)}
        required
        className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant"
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="jelly-button rounded-full bg-primary text-on-primary px-4 py-2 font-semibold disabled:opacity-50"
      >
        {status === "saving" ? "Saving…" : "Update PIN"}
      </button>
      {status === "done" && (
        <p className="text-tertiary text-sm">PIN updated.</p>
      )}
      {status === "error" && <p className="text-error text-sm">{error}</p>}
    </form>
  );
}

export function ChangePasswordForm() {
  const { submit, status, error } = useSubmit("/api/auth/password");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit({ currentPassword, newPassword }, () => {
          setCurrentPassword("");
          setNewPassword("");
        });
      }}
      className="rounded-bubble bg-surface-container p-4 space-y-3"
    >
      <h2 className="font-semibold">Change Password</h2>
      <input
        type="password"
        placeholder="Current password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        required
        className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant"
      />
      <input
        type="password"
        placeholder="New password (min 8 characters)"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        required
        minLength={8}
        className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant"
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="jelly-button rounded-full bg-primary text-on-primary px-4 py-2 font-semibold disabled:opacity-50"
      >
        {status === "saving" ? "Saving…" : "Update Password"}
      </button>
      {status === "done" && (
        <p className="text-tertiary text-sm">Password updated.</p>
      )}
      {status === "error" && <p className="text-error text-sm">{error}</p>}
    </form>
  );
}

export function ProfileForm({ initialName }: { initialName: string | null }) {
  const { submit, status } = useSubmit("/api/auth/profile");
  const [name, setName] = useState(initialName ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit({ name });
      }}
      className="rounded-bubble bg-surface-container p-4 space-y-3"
    >
      <h2 className="font-semibold">Your Details</h2>
      <input
        type="text"
        placeholder="Display name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-bubble px-3 py-2 bg-surface-container-lowest border border-outline-variant"
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="jelly-button rounded-full bg-primary text-on-primary px-4 py-2 font-semibold disabled:opacity-50"
      >
        {status === "saving" ? "Saving…" : "Save"}
      </button>
      {status === "done" && <p className="text-tertiary text-sm">Saved.</p>}
    </form>
  );
}
