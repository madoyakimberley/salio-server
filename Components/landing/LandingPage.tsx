"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Heart,
  Sparkles,
  Star,
  ArrowRight,
  TrendingUp,
  Wallet,
  Lock,
  PiggyBank,
  Home,
  Check,
  Calendar,
  Shield,
  PieChart,
  Utensils,
  Bus,
  Gamepad2,
} from "lucide-react";
// Adjust this import path if ThemeToggle lives somewhere else in Components/.
import { ThemeToggle } from "../ThemeToggle";

/* ---------------------------------------------------------- */
/* Mascot                                                      */
/* ---------------------------------------------------------- */

function BunnyMascot() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // How far the pupils can drift from center, in SVG user units.
    const maxOffsetX = 3.5;
    const maxOffsetY = 4.5;

    function handleMouseMove(event: MouseEvent) {
      const svg = svgRef.current;
      if (!svg) return;

      // Convert the screen point into the SVG's own coordinate space via
      // its current transform matrix. This stays accurate even while the
      // mascot is being rotated/translated by the floating animation,
      // unlike a plain getBoundingClientRect() scale approximation.
      const ctm = svg.getScreenCTM();
      if (!ctm) return;

      const point = svg.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const local = point.matrixTransform(ctm.inverse());

      const dx = local.x - 180;
      const dy = local.y - 180;
      const distance = Math.hypot(dx, dy) || 1;

      setPupil({
        x: (dx / distance) * Math.min(maxOffsetX, Math.abs(dx) / 6),
        y: (dy / distance) * Math.min(maxOffsetY, Math.abs(dy) / 6),
      });
    }

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <svg
      ref={svgRef}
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

      {/* eye sockets — fixed colors on purpose, so they stay visible against
          the head fill in both light and dark mode instead of flipping with
          the theme */}
      <ellipse
        cx="152"
        cy="180"
        rx="11"
        ry="14"
        fill="#ffffff"
        stroke="#00000022"
        strokeWidth="1.5"
      />
      <ellipse
        cx="208"
        cy="180"
        rx="11"
        ry="14"
        fill="#ffffff"
        stroke="#00000022"
        strokeWidth="1.5"
      />

      {/* pupils, follow the cursor */}
      <g
        style={{
          transform: `translate(${pupil.x}px, ${pupil.y}px)`,
          transition: "transform 0.08s ease-out",
        }}
      >
        <ellipse cx="152" cy="180" rx="7" ry="9" fill="#2b2320" />
        <ellipse cx="208" cy="180" rx="7" ry="9" fill="#2b2320" />
        <circle cx="154.5" cy="176" r="2.2" fill="#ffffff" />
        <circle cx="210.5" cy="176" r="2.2" fill="#ffffff" />
      </g>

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
          <Heart
            size={20}
            className="text-primary"
            fill="currentColor"
            strokeWidth={0}
          />
          Salio
        </Link>

        <nav className="flex items-center gap-3 md:gap-4">
          <Link
            href="/login"
            className="hidden font-label text-sm font-medium text-on-surface-variant transition-colors hover:text-primary sm:inline-block"
          >
            Log in
          </Link>
          <ThemeToggle />
          <Link
            href="/signup"
            className="jelly-button rounded-full bg-primary px-5 py-2.5 font-label text-sm font-semibold text-on-primary"
          >
            Get Started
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
            <Sparkles size={14} />
            New: Smart Bill Lock is live
          </span>

          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] text-on-background sm:text-5xl">
            Master your money,
            <br />
            <span className="text-primary">minus the stress.</span>
          </h1>

          <p className="mt-4 max-w-md font-body text-base leading-relaxed text-on-surface-variant">
            Salio helps you budget, save, and grow your money in one place. See
            what you have, lock what you owe, and spend the rest with
            confidence.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="jelly-button inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-label text-sm font-semibold text-on-primary"
            >
              Create your free account
              <ArrowRight size={16} />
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

            <Sparkles
              className="sparkle text-primary"
              style={{ left: "8px", top: "24px", animationDelay: "0.4s" }}
              size={22}
            />
            <Star
              className="sparkle text-secondary"
              style={{ right: "16px", top: "8px", animationDelay: "1.2s" }}
              size={18}
            />
            <Sparkles
              className="sparkle text-tertiary"
              style={{ bottom: "40px", left: "0px", animationDelay: "2s" }}
              size={16}
            />

            <div className="cloud-card elevate-sticker absolute -left-4 top-8 flex items-center gap-2 rounded-lg bg-surface-bright px-3 py-2 sm:-left-8">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tertiary-container text-tertiary">
                <TrendingUp size={16} />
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
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
  preview: ReactNode;
};

const features: Feature[] = [
  {
    icon: <Wallet size={20} />,
    iconBg: "bg-primary-container",
    iconColor: "text-on-primary-container",
    title: "Financial Reality Check",
    description:
      "See your combined balance across all accounts in one place. No more switching apps to figure out if you can afford that latte.",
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
    icon: <Lock size={20} />,
    iconBg: "bg-tertiary-container",
    iconColor: "text-on-tertiary-container",
    title: "Smart Bill Lock",
    description:
      'Secure rent, Wi-Fi, and essentials first. We "lock" these funds safely away so you can spend the rest guilt-free.',
    preview: (
      <div className="inner-sunken rounded bg-surface-container-low px-3.5 py-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-label text-xs font-medium text-on-surface">
            <Home size={14} />
            Rent Locked
          </span>
          <Check size={16} className="text-tertiary" />
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full w-4/5 rounded-full bg-tertiary" />
        </div>
      </div>
    ),
  },
  {
    icon: <PiggyBank size={20} />,
    iconBg: "bg-secondary-container",
    iconColor: "text-on-secondary-container",
    title: "The Crash Pad",
    description:
      "Build your emergency fund painlessly. Small, automated drops into your Crash Pad protect you from high-interest loans when life happens.",
    preview: (
      <div className="inner-sunken flex items-center justify-between rounded bg-surface-container-low px-3.5 py-3">
        <span className="flex items-center gap-1.5 font-label text-xs font-medium text-on-surface">
          <PiggyBank size={14} />
          Emergency
        </span>
        <span className="font-display text-sm font-bold text-on-surface">
          KES 5,000
        </span>
      </div>
    ),
  },
  {
    icon: <PieChart size={20} />,
    iconBg: "bg-primary-container",
    iconColor: "text-primary",
    title: "Visual Spending Tracking",
    description:
      "Watch your spending split into clear categories with progress bars that update as you go. Budgeting you can actually see.",
    preview: (
      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-3 py-1 font-label text-xs font-medium text-on-primary-container">
          <Utensils size={12} />
          Food
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 font-label text-xs font-medium text-on-secondary-container">
          <Bus size={12} />
          Transport
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-container px-3 py-1 font-label text-xs font-medium text-on-tertiary-container">
          <Gamepad2 size={12} />
          Fun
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
          We replaced complex spreadsheets with simple cards and clear numbers.
          Understanding your finances shouldn&apos;t feel like a math test.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="cloud-card rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-6"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full ${feature.iconBg} ${feature.iconColor}`}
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

type Reason = {
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
};

const reasons: Reason[] = [
  {
    icon: <Wallet size={18} />,
    iconBg: "bg-primary-container",
    iconColor: "text-on-primary-container",
    title: "See all your cash in one place",
    description: "No more guessing what's left across three different apps.",
  },
  {
    icon: <Calendar size={18} />,
    iconBg: "bg-secondary-container",
    iconColor: "text-on-secondary-container",
    title: "Never miss a bill again",
    description: "Friendly reminders for due dates, sent before it's urgent.",
  },
  {
    icon: <Shield size={18} />,
    iconBg: "bg-tertiary-container",
    iconColor: "text-on-tertiary-container",
    title: "Build your student safety net",
    description: "Save a little, stress less, one automated drop at a time.",
  },
  {
    icon: <PieChart size={18} />,
    iconBg: "bg-primary-container",
    iconColor: "text-primary",
    title: "Budgeting made simple",
    description:
      "Clear categories and visuals, not spreadsheets and guesswork.",
  },
];

function WhyChoose() {
  return (
    <section className="bg-surface-container-low">
      <div className="mx-auto max-w-6xl px-mobile py-16 md:px-desktop md:py-20">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-3xl font-extrabold text-on-background sm:text-4xl">
            Built for student life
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
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${reason.iconBg} ${reason.iconColor}`}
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
      {/* Solid container-tinted background instead of a multi-hue gradient,
          so text stays legible in both light and dark mode. */}
      <div className="cloud-card relative overflow-hidden rounded-xl bg-primary-container px-8 py-14 text-center sm:px-14">
        <Sparkles
          className="sparkle text-on-primary-container/30"
          style={{ left: "32px", top: "24px" }}
          size={20}
        />
        <Star
          className="sparkle text-on-primary-container/30"
          style={{ right: "40px", bottom: "32px", animationDelay: "1.5s" }}
          size={18}
        />

        <h2 className="font-display text-3xl font-extrabold text-on-primary-container sm:text-4xl">
          Ready to level up?
        </h2>
        <p className="mx-auto mt-3 max-w-md font-body text-on-primary-container/80">
          Join thousands of students taking control of their finances.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="jelly-button inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-label text-sm font-semibold text-on-primary"
          >
            Get Started
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/login"
            className="font-label text-sm font-semibold text-on-primary-container transition-opacity hover:opacity-80"
          >
            I already have an account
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
          <Heart
            size={16}
            className="text-primary"
            fill="currentColor"
            strokeWidth={0}
          />
          Salio
        </span>
        <p>&copy; {new Date().getFullYear()} Salio. Made for students.</p>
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
