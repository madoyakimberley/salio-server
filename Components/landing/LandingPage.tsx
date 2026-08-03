import type { ReactNode } from "react";
import Link from "next/link";

/* ---------------------------------------------------------- */
/* Mascot                                                      */
/* ---------------------------------------------------------- */

function BunnyMascot() {
  return (
    <svg
      viewBox="0 0 360 360"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
      role="img"
      aria-label="Salio mascot, a bunny reading a budget notebook"
    >
      {/* soft ground shadow */}
      <ellipse
        cx="180"
        cy="322"
        rx="110"
        ry="16"
        fill="var(--primary)"
        opacity="0.15"
      />

      {/* ears */}
      <path
        d="M132 96C118 48 122 8 148 4c22-3 30 30 26 66-3 30-14 58-24 70Z"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />
      <path
        d="M228 96c14-48 10-88-16-92-22-3-30 30-26 66 3 30 14 58 24 70Z"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />
      <path
        d="M140 90c-6-34-2-58 12-60 12-2 16 20 12 46-2 18-8 34-14 42Z"
        fill="var(--primary-container)"
      />
      <path
        d="M220 90c6-34 2-58-12-60-12-2-16 20-12 46 2 18 8 34 14 42Z"
        fill="var(--primary-container)"
      />

      {/* crown */}
      <path
        d="M150 62l10 16 14-22 6 24 10-20 8 26h-58l10-24Z"
        fill="var(--secondary)"
        opacity="0.9"
      />
      <circle cx="180" cy="56" r="4" fill="var(--secondary)" />

      {/* head + body */}
      <ellipse
        cx="180"
        cy="190"
        rx="94"
        ry="86"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />
      <ellipse
        cx="180"
        cy="286"
        rx="76"
        ry="52"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />

      {/* cheeks */}
      <ellipse
        cx="130"
        cy="196"
        rx="16"
        ry="11"
        fill="var(--primary)"
        opacity="0.35"
      />
      <ellipse
        cx="230"
        cy="196"
        rx="16"
        ry="11"
        fill="var(--primary)"
        opacity="0.35"
      />

      {/* eyes */}
      <ellipse cx="152" cy="180" rx="9" ry="12" fill="var(--on-surface)" />
      <ellipse cx="208" cy="180" rx="9" ry="12" fill="var(--on-surface)" />
      <circle cx="155" cy="175" r="2.6" fill="var(--surface-bright)" />
      <circle cx="211" cy="175" r="2.6" fill="var(--surface-bright)" />

      {/* nose + mouth */}
      <path
        d="M176 200q4 4 8 0"
        stroke="var(--on-surface)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="180" cy="194" r="2.4" fill="var(--primary)" />

      {/* arms holding a little notebook */}
      <path
        d="M118 268c-14 10-20 24-16 34 10 8 30 4 40-8"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />
      <path
        d="M242 268c14 10 20 24 16 34-10 8-30 4-40-8"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />

      {/* budget notebook */}
      <rect
        x="140"
        y="272"
        width="80"
        height="56"
        rx="8"
        fill="var(--primary-container)"
        stroke="var(--on-primary-container)"
        strokeWidth="2"
      />
      <line
        x1="180"
        y1="276"
        x2="180"
        y2="324"
        stroke="var(--on-primary-container)"
        strokeWidth="2"
      />
      <line
        x1="150"
        y1="288"
        x2="170"
        y2="288"
        stroke="var(--on-primary-container)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="150"
        y1="298"
        x2="166"
        y2="298"
        stroke="var(--on-primary-container)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M192 298l8 8 14-16"
        stroke="var(--tertiary)"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* feet */}
      <ellipse
        cx="148"
        cy="336"
        rx="20"
        ry="10"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />
      <ellipse
        cx="212"
        cy="336"
        rx="20"
        ry="10"
        fill="var(--surface-bright)"
        stroke="var(--outline-variant)"
        strokeWidth="2"
      />
    </svg>
  );
}

/* ---------------------------------------------------------- */
/* Navbar                                                       */
/* ---------------------------------------------------------- */

function Navbar() {
  return (
    <header className="glass sticky top-0 z-40 border-b border-outline-variant/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-mobile py-4 md:px-desktop">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-lg font-bold text-on-background"
        >
          <span aria-hidden className="text-xl">
            💗
          </span>
          Salio
        </Link>

        <nav className="flex items-center gap-2 md:gap-4">
          <Link
            href="/login"
            className="hidden font-label text-sm font-medium text-on-surface-variant transition-colors hover:text-primary sm:inline-block"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="jelly-button rounded-full bg-primary px-5 py-2.5 font-label text-sm font-semibold text-on-primary"
          >
            Get Started ✨
          </Link>
        </nav>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------- */
/* Hero                                                         */
/* ---------------------------------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-container/40 via-background to-tertiary-container/30">
      <div className="mx-auto grid max-w-6xl gap-12 px-mobile py-16 md:grid-cols-2 md:items-center md:px-desktop md:py-24">
        {/* Copy */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1.5 font-label text-xs font-semibold text-on-primary-container">
            🌸 New: Sakura Season Update!
          </span>

          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] text-on-background sm:text-5xl">
            Master your money,
            <br />
            <span className="text-primary">the Kawaii way.</span>
          </h1>

          <p className="mt-4 max-w-md font-body text-base leading-relaxed text-on-surface-variant">
            Turn financial stress into a joyful ritual. Salio helps you budget,
            save, and grow your money with a smile. Ganbatte! 💖
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="jelly-button rounded-full bg-primary px-7 py-3.5 font-label text-sm font-semibold text-on-primary"
            >
              Start Your Sakura Journey →
            </Link>
            <span className="font-body text-sm text-on-surface-variant">
              Free for students forever.
            </span>
          </div>
        </div>

        {/* Mascot */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="floating-mascot relative aspect-square">
            <BunnyMascot />

            <span
              className="sparkle left-2 top-6 text-xl"
              style={{ animationDelay: "0.4s" }}
            >
              ✨
            </span>
            <span
              className="sparkle right-4 top-2 text-lg"
              style={{ animationDelay: "1.2s" }}
            >
              ⭐
            </span>
            <span
              className="sparkle bottom-10 left-0 text-lg"
              style={{ animationDelay: "2s" }}
            >
              💫
            </span>

            <div className="cloud-card elevate-sticker absolute -left-4 top-8 flex items-center gap-2 rounded-lg bg-surface-bright px-3 py-2 sm:-left-8">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tertiary-container text-tertiary">
                📈
              </span>
              <div className="leading-tight">
                <p className="font-label text-[10px] font-medium text-on-surface-variant">
                  Saved this week
                </p>
                <p className="font-display text-sm font-bold text-on-surface">
                  KES 1,500
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- */
/* Feature grid                                                 */
/* ---------------------------------------------------------- */

type Feature = {
  icon: string;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  preview: ReactNode;
};

const features: Feature[] = [
  {
    icon: "💳",
    iconBg: "bg-primary-container",
    iconColor: "text-on-primary-container",
    title: "Financial Reality Check",
    description:
      "See your combined balance across all accounts in one fluffy place. No more switching apps to figure out if you can afford that latte.",
    preview: (
      <div className="inner-sunken flex items-center justify-between rounded bg-surface-container-low px-3.5 py-3">
        <div>
          <p className="font-label text-xs text-on-surface-variant">
            Total Balance
          </p>
          <p className="font-display text-lg font-bold text-on-surface">
            KES 14,250
          </p>
        </div>
        <span className="rounded-full bg-tertiary-container px-2 py-1 font-label text-xs font-semibold text-on-tertiary-container">
          +12%
        </span>
      </div>
    ),
  },
  {
    icon: "🔒",
    iconBg: "bg-tertiary-container",
    iconColor: "text-on-tertiary-container",
    title: "Smart Bill Lock",
    description:
      'Secure rent, Wi-Fi, and essentials first. We "lock" these funds safely away so you can spend the rest guilt-free.',
    preview: (
      <div className="inner-sunken rounded bg-surface-container-low px-3.5 py-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-label text-xs font-medium text-on-surface">
            🏠 Rent Locked
          </span>
          <span className="text-tertiary">✓</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full w-4/5 rounded-full bg-tertiary" />
        </div>
      </div>
    ),
  },
  {
    icon: "🐰",
    iconBg: "bg-secondary-container",
    iconColor: "text-on-secondary-container",
    title: "The Crash Pad",
    description:
      "Build your emergency fund painlessly. Small, automated drops into your Crash Pad protect you from high-interest loans when life happens.",
    preview: (
      <div className="inner-sunken flex items-center justify-between rounded bg-surface-container-low px-3.5 py-3">
        <span className="flex items-center gap-1.5 font-label text-xs font-medium text-on-surface">
          🐷 Emergency
        </span>
        <span className="font-display text-sm font-bold text-on-surface">
          KES 5,000
        </span>
      </div>
    ),
  },
  {
    icon: "✨",
    iconBg: "bg-primary-container",
    iconColor: "text-primary",
    title: "Anime-Inspired Tracking",
    description:
      "Watch your savings grow with cute mascots, satisfying animations, and bubbly progress bars. Budgeting is now your favorite game.",
    preview: (
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-primary-container px-3 py-1 font-label text-xs font-medium text-on-primary-container">
          🍜 Food
        </span>
        <span className="rounded-full bg-secondary-container px-3 py-1 font-label text-xs font-medium text-on-secondary-container">
          🚌 Transport
        </span>
        <span className="rounded-full bg-tertiary-container px-3 py-1 font-label text-xs font-medium text-on-tertiary-container">
          🎮 Fun
        </span>
      </div>
    ),
  },
];

function FeatureGrid() {
  return (
    <section className="mx-auto max-w-6xl px-mobile py-16 md:px-desktop md:py-20">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="font-display text-3xl font-extrabold text-on-background sm:text-4xl">
          Your Money, Demystified.
        </h2>
        <p className="mt-3 font-body text-on-surface-variant">
          We replaced complex spreadsheets with cloud cards and jelly buttons.
          Because understanding your finances shouldn&apos;t feel like a math
          test.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="cloud-card rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-6"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full text-lg ${feature.iconBg} ${feature.iconColor}`}
            >
              {feature.icon}
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-on-surface">
              {feature.title}
            </h3>
            <p className="mt-1.5 font-body text-sm leading-relaxed text-on-surface-variant">
              {feature.description}
            </p>
            <div className="mt-4">{feature.preview}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- */
/* Why choose Salio                                              */
/* ---------------------------------------------------------- */

const reasons = [
  {
    icon: "💳",
    iconBg: "bg-primary-container",
    iconColor: "text-on-primary-container",
    title: "See all your cash in one place",
    description: "No more guessing what's left across three different apps.",
  },
  {
    icon: "🗓️",
    iconBg: "bg-secondary-container",
    iconColor: "text-on-secondary-container",
    title: "Never miss a bill again",
    description: "Friendly reminders for due dates, sent before it's urgent.",
  },
  {
    icon: "🐰",
    iconBg: "bg-tertiary-container",
    iconColor: "text-on-tertiary-container",
    title: "Build your student safety net",
    description: "Save a little, stress less, one automated drop at a time.",
  },
  {
    icon: "✨",
    iconBg: "bg-primary-container",
    iconColor: "text-primary",
    title: "Kawaii budgeting made simple",
    description: "Finance doesn't have to be boring to actually work.",
  },
];

function WhyChoose() {
  return (
    <section className="bg-surface-container-low">
      <div className="mx-auto max-w-6xl px-mobile py-16 md:px-desktop md:py-20">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-3xl font-extrabold text-on-background sm:text-4xl">
            Ganbatte, student! 🎓
          </h2>
          <p className="mt-3 font-body text-on-surface-variant">
            Here&apos;s exactly why students sign up, and why it&apos;s worth
            logging back in every week.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {reasons.map((reason) => (
            <div
              key={reason.title}
              className="cloud-card flex items-start gap-4 rounded-lg bg-surface-bright p-5"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base ${reason.iconBg} ${reason.iconColor}`}
              >
                {reason.icon}
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-on-surface">
                  {reason.title}
                </h3>
                <p className="mt-1 font-body text-sm leading-relaxed text-on-surface-variant">
                  {reason.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- */
/* CTA banner                                                    */
/* ---------------------------------------------------------- */

function CtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-mobile pb-20 md:px-desktop">
      <div className="cloud-card relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-container via-surface-container-low to-tertiary-container/50 px-8 py-14 text-center sm:px-14">
        <span className="sparkle left-8 top-6 text-xl" aria-hidden>
          ✨
        </span>
        <span
          className="sparkle right-10 bottom-8 text-lg"
          style={{ animationDelay: "1.5s" }}
          aria-hidden
        >
          🌸
        </span>

        <h2 className="font-display text-3xl font-extrabold text-on-primary-container sm:text-4xl">
          Ready to level up?
        </h2>
        <p className="mx-auto mt-3 max-w-md font-body text-on-surface-variant">
          Join thousands of students managing their money the Kawaii way.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="jelly-button rounded-full bg-primary px-8 py-3.5 font-label text-sm font-semibold text-on-primary"
          >
            Get Started ✨
          </Link>
          <Link
            href="/login"
            className="font-label text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
          >
            I already have an account →
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- */
/* Footer                                                        */
/* ---------------------------------------------------------- */

function Footer() {
  return (
    <footer className="border-t border-outline-variant/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-mobile py-8 font-body text-sm text-on-surface-variant md:flex-row md:px-desktop">
        <span className="flex items-center gap-1.5 font-display font-semibold text-on-surface">
          💗 Salio
        </span>
        <p>
          &copy; {new Date().getFullYear()} Salio. Made with love for students.
        </p>
      </div>
    </footer>
  );
}

/* ---------------------------------------------------------- */
/* Page                                                          */
/* ---------------------------------------------------------- */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <FeatureGrid />
        <WhyChoose />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
