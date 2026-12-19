import { Facebook, Instagram, Linkedin, Mail, Phone, Youtube } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_PHONES, SOCIAL_LINKS, telHref } from "@/lib/site";

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.3l4.4 5.9zm-1.1 18h1.7L6.3 3.9H4.5z" />
    </svg>
  );
}

/** Social profiles with an href set; shared with the contact page. */
export const SOCIALS = [
  { label: "Facebook", href: SOCIAL_LINKS.facebook, Icon: Facebook },
  { label: "Instagram", href: SOCIAL_LINKS.instagram, Icon: Instagram },
  { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, Icon: Linkedin },
  { label: "X", href: SOCIAL_LINKS.x, Icon: XIcon },
  { label: "YouTube", href: SOCIAL_LINKS.youtube, Icon: Youtube },
].filter((s) => s.href);

/** Contact and social strip above the main navbar. Scrolls away; the navbar below it stays stuck. */
export function TopBar() {
  return (
    <div className="relative hidden overflow-hidden bg-seda-deep text-white dark:bg-[#03211A] lg:block">
      {/* Green sweep in the left corner */}
      <svg className="pointer-events-none absolute left-0 top-0 h-full w-28 text-seda-lime" viewBox="0 0 112 48" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h70C40 8 18 26 0 48z" fill="currentColor" opacity="0.9" />
        <path d="M0 0h104C60 6 26 24 0 48z" fill="currentColor" opacity="0.35" />
      </svg>

      <div className="relative mx-auto flex h-12 max-w-[90rem] items-center justify-between px-4 text-[15px] font-medium sm:px-6 lg:px-12">
        <div className="flex items-center">
          <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2.5 transition-colors hover:text-seda-lime">
            <Mail className="h-5 w-5" aria-hidden="true" />
            {CONTACT_EMAIL}
          </a>
          <span className="mx-6 h-6 w-px bg-white/60" aria-hidden="true" />
          <span className="flex items-center gap-2.5">
            <Phone className="h-5 w-5 shrink-0 fill-current" aria-hidden="true" />
            {CONTACT_PHONES.map((phone, i) => (
              <span key={phone} className="flex items-center gap-2.5">
                {i > 0 && <span className="text-white/60" aria-hidden="true">·</span>}
                <a href={telHref(phone)} className="whitespace-nowrap transition-colors hover:text-seda-lime">
                  {phone}
                </a>
              </span>
            ))}
          </span>
        </div>

        <div className="flex items-center">
          <span className="mr-6 h-6 w-px bg-white/60" aria-hidden="true" />
          <span className="mr-5 font-semibold">Follow Us:</span>
          <ul className="flex items-center gap-4">
            {SOCIALS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`SEDA on ${label}`}
                  className="flex h-8 w-8 items-center justify-center transition-colors hover:text-seda-lime"
                >
                  <Icon className="h-5 w-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
