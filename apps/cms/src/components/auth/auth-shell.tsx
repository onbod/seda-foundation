/* eslint-disable @next/next/no-img-element */
import { FileText, ImageIcon, Settings, Users } from "lucide-react";
import { BASE_PATH } from "@/lib/api";

const asset = (file: string) => `${BASE_PATH}/brand/${file}`;

const HIGHLIGHTS = [
  { icon: FileText, label: "Manage Content" },
  { icon: ImageIcon, label: "Publish News" },
  { icon: Users, label: "Update Team" },
  { icon: Settings, label: "Site Settings" },
];

/** SEDA seal and wordmark, as on the public website. */
function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img
        src={asset("seda-icon-512.png")}
        alt=""
        width={512}
        height={501}
        className={compact ? "h-11 w-auto" : "h-14 w-auto xl:h-16"}
      />
      <span className="flex flex-col leading-none">
        <span className={`font-serif font-extrabold tracking-tight text-white ${compact ? "text-2xl" : "text-[2rem] xl:text-[2.3rem]"}`}>
          SED<span className="text-[#8FEA20]">A</span>
        </span>
        <span className={`font-bold uppercase text-[#8FEA20] ${compact ? "mt-1 text-[0.55rem] tracking-[0.38em]" : "mt-1.5 text-[0.65rem] tracking-[0.42em]"}`}>
          Foundation
        </span>
      </span>
    </div>
  );
}

/**
 * Split-screen frame for the CMS sign-in and password pages: a branded green
 * panel (desktop and tablet) or compact green header (mobile), and the form
 * on white.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white md:flex-row">
      {/* Mobile: compact branded header */}
      <header className="relative overflow-hidden bg-[#063B2B] px-5 pb-7 pt-6 md:hidden">
        <Logo compact />
        <p className="mt-4 font-serif text-xl font-extrabold text-white">Content Management System</p>
        <span className="mt-3 block h-1 w-10 rounded-full bg-[#8FEA20]" aria-hidden="true" />
      </header>

      {/* Tablet and desktop: brand panel */}
      <aside className="relative hidden overflow-hidden bg-[#063B2B] md:flex md:w-[46%] md:flex-col lg:w-[43%]">
        <div className="relative z-10 px-10 pt-12 lg:px-14 lg:pt-14 xl:px-16">
          <Logo />
          <span className="mt-10 block h-1 w-14 rounded-full bg-[#8FEA20]" aria-hidden="true" />
          <h1 className="mt-6 font-serif text-[clamp(2rem,1.2rem+2vw,3rem)] font-extrabold leading-[1.08] tracking-tight text-white">
            Content Management System
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/85 lg:text-lg">
            Manage your website content, news, programmes and more.
          </p>
          <ul className="mt-9 grid max-w-lg grid-cols-2 gap-y-6 lg:grid-cols-4 lg:divide-x lg:divide-white/15">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col items-center px-2 text-center">
                <Icon className="h-8 w-8 text-[#8FEA20]" strokeWidth={1.6} aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold leading-tight text-white">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Landscape with a curved lime-edged top */}
        <div className="relative mt-auto h-[38%] min-h-[220px] w-full">
          <img
            src={asset("login-community.jpg")}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
          />
          <svg className="absolute inset-x-0 -top-px h-20 w-full" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0H400V8C280 70 120 10 0 52Z" fill="#063B2B" />
            <path d="M0 52C120 10 280 70 400 8" fill="none" stroke="#8FEA20" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:px-10 md:py-12 lg:px-16">
        {/* Dotted Africa motif */}
        <div
          className="pointer-events-none absolute right-[4%] top-[5%] hidden h-[34%] w-[24%] max-w-[260px] sm:block"
          style={{
            backgroundImage: "radial-gradient(circle, #19A65A 1.3px, transparent 1.6px)",
            backgroundSize: "9px 9px",
            WebkitMaskImage: `url(${asset("africa-mask.png")})`,
            maskImage: `url(${asset("africa-mask.png")})`,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            opacity: 0.35,
          }}
          aria-hidden="true"
        />
        {/* Soft hills at the bottom */}
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full text-[#19A65A]" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70C90 30 170 90 260 55C320 32 370 40 400 30V100H0Z" fill="currentColor" opacity="0.06" />
          <path d="M0 88C110 60 200 100 300 74C350 62 380 66 400 60V100H0Z" fill="currentColor" opacity="0.08" />
        </svg>

        <div className="relative z-10 w-full max-w-[30rem]">{children}</div>
      </main>
    </div>
  );
}

/** Lime rule and heading block used at the top of each auth form. */
export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <span className="block h-1 w-12 rounded-full bg-[#8FEA20]" aria-hidden="true" />
      <h2 className="mt-5 font-serif text-[2rem] font-extrabold leading-tight tracking-tight text-[#063B2B] sm:text-[2.5rem]">
        {title}
      </h2>
      <p className="mt-2 text-base text-stone-600 sm:text-lg">{subtitle}</p>
    </div>
  );
}

export const AUTH_INPUT =
  "w-full rounded-xl border border-stone-300 bg-white py-3.5 pl-12 pr-4 text-base text-stone-900 placeholder:text-stone-400 transition-colors focus:border-[#19A65A] focus:outline-none focus:ring-4 focus:ring-[#8FEA20]/30 disabled:bg-stone-50";

export const AUTH_BUTTON =
  "flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#8FEA20] px-6 py-4 text-base font-bold text-[#03271E] transition-colors hover:bg-[#A4F046] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#19A65A]/40 disabled:cursor-not-allowed disabled:opacity-70";
