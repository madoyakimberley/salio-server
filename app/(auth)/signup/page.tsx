"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  Mail,
  User,
  Lock,
  ShieldCheck,
  Delete,
  Sparkles,
  Sun,
  Moon,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  PasswordStrength,
  isPasswordValid,
} from "../../../Components/PasswordStrength";
import { api } from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const { setTheme } = useTheme();

  // Step state (1 to 6)
  const [step, setStep] = useState(1);

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [selectedTheme, setSelectedTheme] = useState<"light" | "dark">("dark");

  // Password Visibility Toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // UI status
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Handle instant theme change
  function handleThemeSelect(theme: "light" | "dark") {
    setSelectedTheme(theme);
    setTheme(theme);
  }

  // Keypad Handlers for PINs
  function handleKeypadPress(digit: string, isConfirm: boolean) {
    setError(null);
    if (isConfirm) {
      if (confirmPin.length < 4) {
        const nextPin = confirmPin + digit;
        setConfirmPin(nextPin);
        if (nextPin.length === 4) {
          if (nextPin !== pin) {
            setError("PINs do not match. Please try again.");
            setTimeout(() => setConfirmPin(""), 800);
          } else {
            setStep(6);
          }
        }
      }
    } else {
      if (pin.length < 4) {
        const nextPin = pin + digit;
        setPin(nextPin);
        if (nextPin.length === 4) {
          setStep(5);
        }
      }
    }
  }

  function handleKeypadBackspace(isConfirm: boolean) {
    if (isConfirm) {
      setConfirmPin((prev) => prev.slice(0, -1));
    } else {
      setPin((prev) => prev.slice(0, -1));
    }
  }

  function handleKeypadClear(isConfirm: boolean) {
    if (isConfirm) setConfirmPin("");
    else setPin("");
  }

  // Final Form Submission
  async function handleSubmit() {
    setError(null);
    setSubmitting(true);

    setTheme(selectedTheme);

    const result = await api.signup({
      name,
      email,
      password,
      passcode: pin,
      theme: selectedTheme,
    });

    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/dashboard");
  }

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen p-5 bg-background overflow-hidden">
      {/* Background Sparkles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <span
          className="sparkle absolute text-primary-container"
          style={{ top: "10%", left: "10%", animationDelay: "0s" }}
        >
          <Sparkles size={18} />
        </span>
        <span
          className="sparkle absolute text-secondary-container"
          style={{ top: "35%", right: "15%", animationDelay: "0.5s" }}
        >
          <Sparkles size={20} />
        </span>
        <span
          className="sparkle absolute text-tertiary"
          style={{ bottom: "20%", left: "20%", animationDelay: "1s" }}
        >
          <Sparkles size={16} />
        </span>
        <span
          className="sparkle absolute text-primary-container"
          style={{ bottom: "35%", right: "10%", animationDelay: "1.5s" }}
        >
          <Sparkles size={22} />
        </span>
      </div>

      {/* Header Bar with Back Button & Stage Counter */}
      <header className="fixed top-0 left-0 w-full p-4 flex items-center justify-between z-20 max-w-lg mx-auto right-0">
        {step > 1 ? (
          <button
            onClick={() => {
              setError(null);
              setStep((s) => s - 1);
            }}
            className="flex items-center gap-1 text-sm font-semibold text-primary hover:opacity-80 transition-opacity"
          >
            <ArrowLeft size={18} /> Back
          </button>
        ) : (
          <div />
        )}
        <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant bg-surface-container px-3 py-1 rounded-full cloud-card">
          Stage {step} of 6
        </span>
      </header>

      <main className="w-full max-w-[440px] z-10 flex flex-col items-center gap-6 pt-12 pb-8">
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>

        {/* Mascot Header & Dynamic Speech Bubble */}
        <div className="relative w-full flex flex-col items-center">
          <div className="mb-3 bg-surface px-5 py-2.5 rounded-2xl cloud-card z-20 text-center max-w-[340px]">
            <p className="text-xs md:text-sm font-medium text-primary leading-tight">
              {step === 1 && "Let's get started!"}
              {step === 2 &&
                "Welcome! We need your school email to unlock student rewards."}
              {step === 3 &&
                "Create a strong password to keep your savings secure."}
              {step === 4 && "Set a 4-digit PIN for quick access on the go."}
              {step === 5 && "Re-enter your 4-digit PIN to confirm accuracy."}
              {step === 6 && "Choose a vibe that matches your style."}
            </p>
          </div>

          <div className="floating-mascot w-28 h-28 rounded-full bg-primary-container flex items-center justify-center overflow-hidden shadow-inner">
            <img
              src="images/mascot.jpg"
              alt="Salio mascot"
              className="w-full h-full object-contain p-2"
            />
          </div>
        </div>

        {/* STEP 1: BASIC INFO */}
        {step === 1 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-6">
            <div className="text-center">
              <h1 className="font-display text-2xl font-extrabold text-primary">
                Basic Info
              </h1>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Tell us what we should call you
              </p>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                <User size={14} /> Full Name
              </label>
              <input
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-14 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            <button
              disabled={!name.trim()}
              onClick={() => setStep(2)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              Next <ArrowLeft size={18} className="rotate-180" />
            </button>

            <div className="text-center pt-2">
              <p className="font-body text-xs text-on-surface-variant">
                Already a member?{" "}
                <Link
                  href="/login"
                  className="font-bold text-primary hover:underline"
                >
                  Login
                </Link>
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: STUDENT EMAIL */}
        {step === 2 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-6">
            <div className="text-center">
              <h1 className="font-display text-2xl font-extrabold text-primary">
                Student Email
              </h1>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                We'll use this to verify your student status
              </p>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                <Mail size={14} /> Student Email
              </label>
              <input
                type="email"
                autoFocus
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@student.uni.edu"
                className="w-full h-14 px-5 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
              />
            </div>

            <button
              disabled={!isEmailValid}
              onClick={() => setStep(3)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              Next <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 3: PASSWORD */}
        {step === 3 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-5">
            <div className="text-center">
              <h1 className="font-display text-2xl font-extrabold text-primary">
                Create Password
              </h1>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Make sure it passes all the checks below
              </p>
            </div>

            <div className="space-y-4">
              {/* Password Input with Eye Toggle */}
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  <Lock size={14} /> Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-12 pl-5 pr-12 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Input with Eye Toggle */}
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  <Lock size={14} /> Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-12 pl-5 pr-12 rounded-full border-none bg-surface-container-low inner-sunken focus:ring-2 focus:ring-primary outline-none font-body text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Shared Password Strength Validator */}
              <div className="bg-surface-container-low p-4 rounded-xl inner-sunken">
                <PasswordStrength
                  password={password}
                  confirmPassword={confirmPassword}
                />
              </div>
            </div>

            <button
              disabled={!isPasswordValid(password, confirmPassword)}
              onClick={() => setStep(4)}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              Next <ArrowLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* STEP 4: SET PIN */}
        {step === 4 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-6 text-center">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-primary">
                Set Your Secure PIN
              </h1>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Enter your 4-digit PIN
              </p>
            </div>

            {/* PIN Dots */}
            <div className="flex justify-center items-center gap-4 py-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full transition-all duration-200 ${
                    idx < pin.length
                      ? "bg-primary scale-110 shadow"
                      : "bg-surface-container-high border border-outline-variant"
                  }`}
                />
              ))}
            </div>

            {/* Keypad */}
            <Keypad
              onDigit={(d) => handleKeypadPress(d, false)}
              onClear={() => handleKeypadClear(false)}
              onBackspace={() => handleKeypadBackspace(false)}
            />
          </div>
        )}

        {/* STEP 5: CONFIRM PIN */}
        {step === 5 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-6 text-center">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-primary">
                Confirm Your PIN
              </h1>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Please re-enter your 4-digit PIN
              </p>
            </div>

            {/* PIN Dots */}
            <div className="flex justify-center items-center gap-4 py-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full transition-all duration-200 ${
                    idx < confirmPin.length
                      ? "bg-primary scale-110 shadow"
                      : "bg-surface-container-high border border-outline-variant"
                  }`}
                />
              ))}
            </div>

            {error && (
              <p className="text-xs text-error font-semibold animate-shake">
                {error}
              </p>
            )}

            {/* Keypad */}
            <Keypad
              onDigit={(d) => handleKeypadPress(d, true)}
              onClear={() => handleKeypadClear(true)}
              onBackspace={() => handleKeypadBackspace(true)}
            />
          </div>
        )}

        {/* STEP 6: THEME SELECTION */}
        {step === 6 && (
          <div className="w-full bg-surface rounded-2xl p-6 cloud-card space-y-6 text-center">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-primary">
                Pick Your Vibe
              </h1>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Select a theme for your dashboard
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Light Mode Card */}
              <button
                type="button"
                onClick={() => handleThemeSelect("light")}
                className={`relative flex flex-col items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                  selectedTheme === "light"
                    ? "border-primary bg-primary-container/20 scale-[1.02]"
                    : "border-outline-variant bg-surface-container-low hover:border-primary/50"
                }`}
              >
                {selectedTheme === "light" && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
                <div className="w-10 h-10 rounded-full bg-salio-pinklight text-primary flex items-center justify-center mb-3">
                  <Sun size={20} />
                </div>
                <span className="font-display font-bold text-sm text-on-surface">
                  Light Mode
                </span>
                <span className="text-[10px] text-on-surface-variant mt-0.5">
                  Kawaii Soft
                </span>
              </button>

              {/* Midnight Dark Card */}
              <button
                type="button"
                onClick={() => handleThemeSelect("dark")}
                className={`relative flex flex-col items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                  selectedTheme === "dark"
                    ? "border-primary bg-primary-container/20 scale-[1.02]"
                    : "border-outline-variant bg-surface-container-low hover:border-primary/50"
                }`}
              >
                {selectedTheme === "dark" && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
                <div className="w-10 h-10 rounded-full bg-surface-container-highest text-secondary flex items-center justify-center mb-3">
                  <Moon size={20} />
                </div>
                <span className="font-display font-bold text-sm text-on-surface">
                  Midnight Mode
                </span>
                <span className="text-[10px] text-on-surface-variant mt-0.5">
                  Dark Neon
                </span>
              </button>
            </div>

            {error && (
              <p className="text-xs text-error font-semibold">{error}</p>
            )}

            <button
              disabled={submitting}
              onClick={handleSubmit}
              className="jelly-button w-full h-14 bg-primary text-on-primary rounded-full font-display font-bold text-lg hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none mt-2"
            >
              {submitting ? "Creating Account..." : "Complete Setup"}
            </button>
          </div>
        )}

        {/* Salio Safety Footer Badge */}
        <div className="flex items-center justify-center gap-2 opacity-50 pt-2">
          <ShieldCheck size={14} />
          <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
            Secured with Salio Safety
          </span>
        </div>
      </main>
    </div>
  );
}

// Custom On-Screen Keypad Component for PIN Steps
function Keypad({
  onDigit,
  onClear,
  onBackspace,
}: {
  onDigit: (digit: string) => void;
  onClear: () => void;
  onBackspace: () => void;
}) {
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto pt-2">
      {digits.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onDigit(d)}
          className="w-16 h-16 rounded-full bg-surface-container-high hover:bg-primary-container text-on-surface font-display text-xl font-bold flex items-center justify-center transition-all active:scale-90 mx-auto shadow-sm"
        >
          {d}
        </button>
      ))}

      <button
        type="button"
        onClick={onClear}
        className="w-16 h-16 rounded-full bg-surface-container-low text-on-surface-variant font-display text-sm font-semibold flex items-center justify-center transition-all active:scale-90 mx-auto"
      >
        Clear
      </button>

      <button
        type="button"
        onClick={() => onDigit("0")}
        className="w-16 h-16 rounded-full bg-surface-container-high hover:bg-primary-container text-on-surface font-display text-xl font-bold flex items-center justify-center transition-all active:scale-90 mx-auto shadow-sm"
      >
        0
      </button>

      <button
        type="button"
        onClick={onBackspace}
        className="w-16 h-16 rounded-full bg-surface-container-low text-on-surface-variant font-display text-sm font-semibold flex items-center justify-center transition-all active:scale-90 mx-auto"
      >
        <Delete size={20} />
      </button>
    </div>
  );
}
