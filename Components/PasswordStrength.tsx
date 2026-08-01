"use client";
import { Check, Circle } from "lucide-react";

type Props = { password: string; confirmPassword: string };

const RULES = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "One number", test: (p: string) => /\d/.test(p) },
  {
    label: "One special character",
    test: (p: string) => /[^A-Za-z0-9]/.test(p),
  },
];

export function PasswordStrength({ password, confirmPassword }: Props) {
  const checks = RULES.map((r) => ({
    label: r.label,
    passed: r.test(password),
  }));
  const matches = confirmPassword.length > 0 && password === confirmPassword;
  const allChecks = [...checks, { label: "Passwords match", passed: matches }];
  const passedCount = allChecks.filter((c) => c.passed).length;

  return (
    <div className="space-y-2">
      <div className="h-1.5 w-full rounded-pill bg-surface-container-high overflow-hidden">
        <div
          className="h-full rounded-pill bg-primary transition-all duration-300"
          style={{ width: `${(passedCount / allChecks.length) * 100}%` }}
        />
      </div>
      <ul className="space-y-1">
        {allChecks.map((c) => (
          <li key={c.label} className="flex items-center gap-2 text-sm">
            {c.passed ? (
              <Check size={16} className="text-tertiary" />
            ) : (
              <Circle size={16} className="text-outline-variant" />
            )}
            <span
              className={
                c.passed ? "text-on-surface" : "text-on-surface-variant"
              }
            >
              {c.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function isPasswordValid(password: string, confirmPassword: string) {
  return (
    RULES.every((r) => r.test(password)) &&
    password === confirmPassword &&
    confirmPassword.length > 0
  );
}
