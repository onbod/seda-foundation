import type { Metadata } from "next";
import Image from "next/image";
import {
  Building2,
  GraduationCap,
  Heart,
  HeartPulse,
  Leaf,
  Smartphone,
  Sprout,
  UsersRound,
  Zap,
} from "lucide-react";
import { CONTACT_EMAIL, CONTACT_PHONES, DONATION_DETAILS, pageMetadata, telHref } from "@/lib/site";
import { apiFetch } from "@/lib/api";
import { CopyButton } from "@/components/copy-button";
import { PledgeButton } from "@/components/pledge-dialog";

export const metadata: Metadata = pageMetadata({
  title: "Donate to SEDA: Support Communities in Sierra Leone",
  description:
    "Donate to the SEDA Foundation to support agriculture, education, renewable energy, healthcare and social services for communities in Sierra Leone.",
  path: "/donate",
});

type DonationDetails = {
  mobileMoney: { provider: string; number: string; accountName?: string }[];
  banks: { bankName: string; accountName: string; accountNumber: string; branch?: string }[];
  instructions?: string | null;
};

/**
 * Payment details confirmed by a finance officer in the CMS (Donations > Mobile Money & Bank Details).
 * Until some are confirmed there, the site falls back to the details in src/lib/site.ts.
 */
async function getDonationDetails(): Promise<{ details: DonationDetails; fromCms: boolean }> {
  try {
    const s = await apiFetch<{ donationDetails: DonationDetails | null }>("/settings/public");
    const d = s.donationDetails;
    if (d && (d.mobileMoney?.length || d.banks?.length)) {
      return { details: { mobileMoney: d.mobileMoney ?? [], banks: d.banks ?? [], instructions: d.instructions ?? null }, fromCms: true };
    }
  } catch {
    // API unreachable: use the bundled details below.
  }
  return { details: { mobileMoney: [...DONATION_DETAILS.mobileMoney], banks: [...DONATION_DETAILS.banks] }, fromCms: false };
}

const HERO_POINTS = [
  { Icon: Leaf, text: ["Empower", "Communities"] },
  { Icon: UsersRound, text: ["Create", "Opportunities"] },
  { Icon: Sprout, text: ["Drive", "Sustainable Change"] },
];

const SUPPORT_AREAS = [
  { label: "Agriculture", href: "/our-work/agriculture", Icon: Sprout },
  { label: "Education", href: "/our-work/education", Icon: GraduationCap },
  { label: "Energy", href: "/our-work/energy", Icon: Zap },
  { label: "Health", href: "/our-work/health", Icon: HeartPulse },
  { label: "Social Services", href: "/our-work/social-services", Icon: UsersRound },
];

/** Development-only reminder that the payment details are still placeholders. */
function PlaceholderNotice({ placeholder }: { placeholder: boolean }) {
  if (!placeholder) return null;
  return (
    <p className="mx-auto mt-5 max-w-2xl rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
      Placeholder payment details from the mockup. Replace them in <code>src/lib/site.ts</code> and set{" "}
      <code>confirmed: true</code>; until then the numbers are hidden in production.
    </p>
  );
}

/** Provider tile: the supplied Afrimoney logo; Orange Money as a plain text badge. */
function ProviderTile({ provider }: { provider: string }) {
  if (provider === "Afrimoney") {
    return (
      <div className="relative h-16 w-full overflow-hidden rounded-xl bg-[#A1196F] sm:w-44">
        <Image src="/images/payments/afrimoney.png" alt="Afrimoney" fill sizes="176px" className="object-cover" />
      </div>
    );
  }
  return (
    <div className="flex h-16 w-full items-center justify-center rounded-xl bg-[#FF7900] px-4 text-center font-serif text-lg font-bold leading-tight text-white sm:w-44">
      {provider}
    </div>
  );
}

export default async function DonatePage() {
  const { details, fromCms } = await getDonationDetails();
  /** Hide placeholder payment numbers from real visitors until SEDA confirms them. */
  const IS_PLACEHOLDER = !fromCms && !DONATION_DETAILS.confirmed;
  const SHOW_DETAILS = !IS_PLACEHOLDER || process.env.NODE_ENV !== "production";
  return (
    <>
      {/* ─── Hero: deep green message panel, lime curve, photo ─────────── */}
      <section className="relative isolate overflow-hidden bg-seda-deep text-white">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[52%] lg:block">
          <Image
            src="/images/field/pupils-with-staff.jpg"
            alt=""
            fill
            priority
            sizes="52vw"
            className="object-cover object-center"
          />
          {/* Lime curve and deep green wedge along the photo's left edge */}
          <svg className="absolute inset-y-0 -left-px h-full w-28" viewBox="0 0 112 400" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0h64C30 120 22 260 30 400H0z" fill="#063B2B" />
            <path d="M64 0h14C42 120 34 260 42 400H30C22 260 30 120 64 0z" fill="#8FEA20" />
          </svg>
        </div>
        <div className="mx-auto max-w-[90rem] px-4 py-14 sm:px-6 sm:py-16 lg:px-12 lg:py-20">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.06em] text-white">
              <span className="h-1 w-10 rounded-full bg-seda-lime" aria-hidden="true" />
              Support SEDA
            </p>
            <h1 className="mt-4 font-serif text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              Make a Difference <br className="hidden sm:block" />
              in <span className="text-seda-lime">African Communities</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/90 sm:text-lg">
              Your donation helps us deliver practical and sustainable solutions in agriculture, education, energy,
              health and social services, creating opportunities and improving lives across Africa.
            </p>
            <ul className="mt-8 flex flex-wrap gap-y-4">
              {HERO_POINTS.map(({ Icon, text }, i) => (
                <li key={text[1]} className={`flex items-center gap-3 pr-5 ${i > 0 ? "border-l border-white/25 pl-5" : ""}`}>
                  <Icon className="h-7 w-7 shrink-0 text-seda-lime" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-sm font-semibold leading-tight">
                    {text[0]}
                    <br />
                    {text[1]}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#ways-to-donate" className="btn btn-primary btn-lg">
                Donate Now
              </a>
              <PledgeButton className="btn btn-secondary btn-lg on-dark" />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Ways to donate ─────────────────────────────────────────────── */}
      <section id="ways-to-donate" className="scroll-mt-28 bg-[#ffffff] py-16 sm:py-20 dark:bg-seda-ink">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="flex items-center justify-center gap-6 font-serif text-3xl font-extrabold text-seda-deep sm:text-4xl dark:text-white">
              <span className="hidden h-1 w-24 rounded-full bg-seda-lime sm:block" aria-hidden="true" />
              Ways to Donate
              <span className="hidden h-1 w-24 rounded-full bg-seda-lime sm:block" aria-hidden="true" />
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg dark:text-white/80">
              Support SEDA through Mobile Money or a Bank Transfer. Your contribution, no matter the size, helps us
              create lasting impact in our communities.
            </p>
            <PlaceholderNotice placeholder={IS_PLACEHOLDER} />
          </div>

          {details.instructions && (
            <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-center text-stone-700 dark:text-white/80">{details.instructions}</p>
          )}
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* Mobile money */}
            <div className="rounded-3xl bg-[#EEF6F1] p-6 sm:p-10 dark:bg-white/[0.06]">
              <div className="flex gap-5">
                <Smartphone className="h-12 w-12 shrink-0 text-[#147F47] dark:text-seda-lime" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3 className="font-serif text-2xl font-bold text-seda-deep dark:text-white">Donate via Mobile Money</h3>
                  <p className="mt-1 text-stone-700 dark:text-white/80">
                    Send your donation securely using any of our supported mobile money services.
                  </p>
                </div>
              </div>
              <ul className="mt-8 space-y-4">
                {details.mobileMoney.map(({ provider, number }) => (
                  <li key={`${provider}-${number}`} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <ProviderTile provider={provider} />
                    <div className="flex h-16 flex-1 items-center justify-between rounded-xl bg-[#ffffff] pl-6 pr-3 shadow-sm dark:bg-white/10">
                      {SHOW_DETAILS ? (
                        <>
                          <span className="font-serif text-xl font-bold text-seda-deep sm:text-2xl dark:text-white">
                            {number}
                          </span>
                          <CopyButton value={number.replace(/\s/g, "")} label={`${provider} number`} />
                        </>
                      ) : (
                        <span className="text-stone-600 dark:text-white/70">Details coming soon</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bank transfer */}
            <div className="rounded-3xl border border-stone-300 p-6 sm:p-10 dark:border-white/15">
              <div className="flex gap-5">
                <Building2 className="h-12 w-12 shrink-0 text-[#147F47] dark:text-seda-lime" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3 className="font-serif text-2xl font-bold text-seda-deep dark:text-white">Donate via Bank Transfer</h3>
                  <p className="mt-1 text-stone-700 dark:text-white/80">
                    You can also make a direct deposit or bank transfer to our Foundation account.
                  </p>
                </div>
              </div>
              {SHOW_DETAILS ? (
                <div className="mt-8 space-y-5">
                  {details.banks.map((bank) => (
                    <dl
                      key={`${bank.bankName}-${bank.accountNumber}`}
                      className="overflow-hidden rounded-xl border border-stone-200 dark:border-white/15"
                    >
                      {(
                        [
                          ["Bank Name", bank.bankName],
                          ["Account Name", bank.accountName],
                          ["Account Number", bank.accountNumber],
                          ["Branch", bank.branch],
                        ] as [string, string | undefined][]
                      ).filter((r): r is [string, string] => !!r[1]).map(([k, v], i) => (
                        <div key={k} className={`grid grid-cols-1 min-[400px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${i > 0 ? "border-t border-stone-200 dark:border-white/15" : ""}`}>
                          <dt className="bg-[#EEF6F1] px-4 py-3 font-semibold text-seda-deep sm:px-6 dark:bg-white/[0.06] dark:text-white">{k}</dt>
                          <dd className="flex items-center justify-between gap-2 px-4 py-3 text-stone-800 sm:px-6 dark:text-white/90">
                            <span className="min-w-0 [overflow-wrap:anywhere]">{v}</span>
                            {k === "Account Number" && <CopyButton value={v} label={`${bank.bankName} account number`} />}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ))}
                </div>
              ) : (
                <p className="mt-8 rounded-xl bg-[#EEF6F1] px-6 py-5 text-stone-700 dark:bg-white/[0.06] dark:text-white/80">
                  Bank details coming soon. Please <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">contact us</a> to give by bank transfer.
                </p>
              )}
            </div>
          </div>

          {/* Pledge prompt */}
          <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl bg-seda-deep px-6 py-7 text-white sm:flex-row sm:items-center sm:px-10 dark:bg-white/[0.06]">
            <div>
              <h3 className="font-serif text-2xl font-extrabold">Can&apos;t give today?</h3>
              <p className="mt-1 text-white/85">
                Make a pledge to support SEDA and we&apos;ll follow up to help you complete your gift.
              </p>
            </div>
            <PledgeButton />
          </div>

          {/* Support areas + assistance */}
          <div className="mt-14 grid gap-10 border-t border-stone-200 pt-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:divide-x lg:divide-stone-200 dark:border-white/15 dark:lg:divide-white/15">
            <div>
              <h3 className="font-serif text-2xl font-extrabold text-seda-deep dark:text-white">Your Support Helps Us</h3>
              <ul className="mt-6 grid grid-cols-3 gap-6 sm:grid-cols-5">
                {SUPPORT_AREAS.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a href={href} className="group flex flex-col items-center gap-2 text-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EEF6F1] text-[#147F47] transition-colors group-hover:bg-[#147F47] group-hover:text-white dark:bg-white/[0.06] dark:text-seda-lime">
                        <Icon className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="font-serif text-sm font-bold leading-tight text-seda-deep sm:text-base dark:text-white">{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-start gap-5 lg:pl-10">
              <Heart className="h-12 w-12 shrink-0 text-[#147F47] dark:text-seda-lime" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <h3 className="font-serif text-xl font-extrabold text-seda-deep dark:text-white">Need Assistance?</h3>
                <p className="mt-1 text-stone-700 dark:text-white/80">
                  For donation enquiries or support, contact us at{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-seda-deep underline-offset-2 hover:underline dark:text-white">{CONTACT_EMAIL}</a>, or call{" "}
                  {CONTACT_PHONES.map((phone, i) => (
                    <span key={phone}>
                      {i > 0 && (i === CONTACT_PHONES.length - 1 ? " or " : ", ")}
                      <a href={telHref(phone)} className="whitespace-nowrap font-semibold text-seda-deep underline-offset-2 hover:underline dark:text-white">{phone}</a>
                    </span>
                  ))}
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
