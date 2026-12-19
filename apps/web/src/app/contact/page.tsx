import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONES, pageMetadata, telHref } from "@/lib/site";
import { SOCIALS } from "@/components/layout/top-bar";
import { ContactForm } from "@/components/contact-form";
import { api } from "@/lib/api";

export const metadata: Metadata = pageMetadata({
  title: "Contact SEDA Foundation, Freetown, Sierra Leone",
  description:
    "Contact the SEDA Foundation at 13 Walpole Street, Freetown, Sierra Leone, about partnerships, donations or information on our work.",
  path: "/contact",
});

function InfoRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-5 border-b border-stone-200 py-6 first:pt-0 last:border-0 dark:border-white/10">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#DDF3D0] text-seda-deep" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0 pt-1">
        <h3 className="font-serif text-xl font-extrabold text-seda-deep dark:text-white">{title}</h3>
        <div className="mt-1 break-words text-base leading-relaxed text-stone-700">{children}</div>
      </div>
    </li>
  );
}

/** Address lines saved in the CMS settings, or the built-in address if none is set. */
async function getAddressLines(): Promise<readonly string[]> {
  try {
    const { address } = await api.settings.public();
    const lines = (address ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length) return lines;
  } catch {
    // CMS unreachable: use the built-in address.
  }
  return CONTACT_ADDRESS;
}

export default async function ContactPage() {
  const addressLines = await getAddressLines();
  return (
    <section className="relative overflow-hidden bg-white dark:bg-seda-deep" aria-labelledby="contact-heading">
      {/* Soft green hill behind the form */}
      <div className="pointer-events-none absolute -right-48 top-72 hidden h-[34rem] w-[64rem] rounded-[50%] bg-[#EEF8E8] dark:bg-white/[0.03] lg:block" aria-hidden="true" />
      {/* Dotted Africa, drawn from the logo's outline */}
      <div
        className="pointer-events-none absolute right-6 top-8 hidden aspect-[930/1022] w-64 text-seda-green/25 lg:block xl:right-16 xl:w-72"
        style={{
          backgroundImage: "radial-gradient(currentColor 1.6px, transparent 1.8px)",
          backgroundSize: "9px 9px",
          WebkitMaskImage: "url(/assets/brand/africa-mask.png)",
          maskImage: "url(/assets/brand/africa-mask.png)",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-10 sm:px-6 sm:pb-24 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-10 lg:px-8 lg:pt-12">
        {/* Heading (first on phones) */}
        <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:self-end">
          <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em] text-seda-deep dark:text-white">
            <span className="h-1 w-14 rounded-full bg-seda-lime" aria-hidden="true" />
            Contact SEDA
          </p>
          <h1 id="contact-heading" className="mt-4 font-serif text-[clamp(2.75rem,1.9rem+3.6vw,4.75rem)] font-extrabold leading-[1.02] tracking-tight text-seda-deep dark:text-white">
            Get in Touch
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-700">
            We&apos;re here to answer your questions, discuss partnership opportunities and provide more
            information about our work.
          </p>

        </div>

        {/* Photo with lime curve */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="relative mr-3">
            {/* Lime curve on the photo's right edge */}
            <div className="absolute inset-y-0 -right-3 left-0 rounded-[1.5rem] rounded-br-[7rem] rounded-tr-[2rem] bg-seda-lime" aria-hidden="true" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] rounded-br-[7rem] rounded-tr-[2rem]">
              <Image
                src="/images/field/pupils-with-staff.jpg"
                alt="Pupils in green uniforms gathered with a SEDA Foundation visitor outside their school"
                fill
                priority
                sizes="(min-width: 1024px) 480px, 100vw"
                className="kenburns object-cover object-[55%_50%]"
              />
            </div>
          </div>
        </div>

        {/* Message form */}
        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-2">
          <div className="relative rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(3,39,30,0.10)] ring-1 ring-stone-200/80 dark:bg-seda-ink sm:p-10">
            <h2 className="font-serif text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] font-extrabold leading-tight text-seda-deep dark:text-white">
              Send Us a Message
            </h2>
            <p className="mt-2 text-base leading-relaxed text-stone-700">
              Have a question, enquiry or partnership idea? Fill in the form below and our team will get back to
              you.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </div>

        {/* Contact details and social links */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-3">
          <ul>
            <InfoRow icon={<MapPin className="h-6 w-6" />} title="Our Address">
              <address className="not-italic">
                <span className="block">Social and Economic Development for Africa Foundation</span>
                {addressLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </address>
            </InfoRow>
            {CONTACT_PHONES.length > 0 && (
              <InfoRow icon={<Phone className="h-6 w-6" />} title="Phone">
                {CONTACT_PHONES.map((phone) => (
                  <a key={phone} href={telHref(phone)} className="block hover:text-seda-green hover:underline">
                    {phone}
                  </a>
                ))}
              </InfoRow>
            )}
            {CONTACT_EMAIL && (
              <InfoRow icon={<Mail className="h-6 w-6" />} title="Email">
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-seda-green hover:underline">
                  {CONTACT_EMAIL}
                </a>
              </InfoRow>
            )}
          </ul>

          {SOCIALS.length > 0 && (
            <div className="mt-4 border-t border-stone-200 pt-8 dark:border-white/10">
              <h2 className="font-serif text-2xl font-extrabold text-seda-deep dark:text-white">Follow Us</h2>
              <ul className="mt-5 flex flex-wrap gap-3">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`SEDA on ${label} (opens in a new tab)`}
                      className="flex h-12 w-12 items-center justify-center rounded-xl bg-seda-deep text-white transition-colors hover:bg-seda-lime hover:text-seda-ink dark:bg-white/10"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
