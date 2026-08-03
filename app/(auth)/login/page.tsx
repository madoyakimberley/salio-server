// app/(auth)/login/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  School,
  ShieldCheck,
} from "lucide-react";
import { api } from "../../../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await api.login({ email, password, passcode });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen p-5 bg-background overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0">
        <span
          className="sparkle text-primary-container text-xl"
          style={{ top: "10%", left: "10%", animationDelay: "0s" }}
        >
          ✦
        </span>
        <span
          className="sparkle text-secondary-container text-xl"
          style={{ top: "35%", right: "15%", animationDelay: "0.5s" }}
        >
          ✦
        </span>
        <span
          className="sparkle text-tertiary text-xl"
          style={{ bottom: "20%", left: "20%", animationDelay: "1s" }}
        >
          ✦
        </span>
        <span
          className="sparkle text-primary-container text-xl"
          style={{ bottom: "35%", right: "10%", animationDelay: "1.5s" }}
        >
          ✦
        </span>
      </div>

      <main className="w-full max-w-[480px] z-10 flex flex-col items-center gap-6">
        <div className="relative w-full flex flex-col items-center">
          <div className="absolute -top-12 bg-surface px-6 py-2 rounded-md cloud-card z-20">
            <p className="text-sm font-medium text-primary">
              Ganbatte! Let&apos;s save!
            </p>
          </div>
          <div className="floating-mascot w-40 h-40 mb-4 rounded-full bg-primary-container flex items-center justify-center overflow-hidden">
            <img
              src="images/mascot.jpg"
              alt="Salio mascot"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="font-display text-4xl font-extrabold text-primary text-center">
            Ohaio!
          </h1>
          <p className="font-body text-on-surface-variant text-center px-8">
            Ready to make your pockets smile today?
          </p>
        </div>

        <div className="w-full bg-surface rounded-lg p-8 cloud-card space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                <Mail size={14} /> Student Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@uni.edu"
                className="w-full h-14 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary-container outline-none font-body text-on-surface"
              />
            </div>

            <div className="space-y-2">
              {/* <div className="flex justify-between items-center">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  <Lock size={14} /> Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot?
                </Link>
              </div> */}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-14 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary-container outline-none font-body text-on-surface"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-primary"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                <ShieldCheck size={14} /> Passcode
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ""))}
                placeholder="4-6 digits"
                className="w-full h-14 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary-container outline-none font-body text-on-surface text-center tracking-[0.5em]"
              />
            </div>

            {error && <p className="text-sm text-error text-center">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:pointer-events-none"
            >
              {submitting ? "Logging in..." : "Login"}
              <ArrowLeft size={18} className="rotate-180" />
            </button>
          </form>
        </div>

        <div className="text-center space-y-4">
          <p className="font-body text-on-surface-variant">
            First time here?{" "}
            <Link
              href="/signup"
              className="font-bold text-primary hover:text-on-primary-container"
            >
              Create Account
            </Link>
          </p>
          <div className="flex items-center justify-center gap-2 opacity-50">
            <ShieldCheck size={14} />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Secured with Salio Safety
            </span>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-primary-container/10 to-transparent -z-10" />
    </div>
  );
}
