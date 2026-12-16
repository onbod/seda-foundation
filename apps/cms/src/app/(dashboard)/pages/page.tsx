"use client";

import Link from "next/link";
import { ExternalLink, GalleryHorizontal, Images, FileText, TrendingUp, Newspaper, UsersRound, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { SITE_URL, canOpen } from "@/lib/site";
import { useAdminUser } from "@/components/admin/shell";

/**
 * The website's pages and the CMS sections that feed them. Page layouts and
 * fixed wording live in the website code; these sections are editable here.
 */
const PAGES = [
  { path: "/", title: "Home", sections: [{ href: "/hero-slides", label: "Hero slides", icon: GalleryHorizontal }, { href: "/impact-metrics", label: "Impact figures", icon: TrendingUp }] },
  { path: "/about", title: "About", sections: [{ href: "/board-members", label: "Board members", icon: UsersRound }] },
  { path: "/our-work", title: "Our Work & Focus Areas", sections: [{ href: "/focus-areas", label: "Focus areas", icon: FileText }, { href: "/programs", label: "Programmes", icon: FileText }] },
  { path: "/news", title: "News & Updates", sections: [{ href: "/news", label: "News articles", icon: Newspaper }] },
  { path: "/stories", title: "Stories", sections: [{ href: "/stories", label: "Stories", icon: FileText }] },
  { path: "/gallery", title: "Gallery", sections: [{ href: "/gallery", label: "Gallery photos", icon: Images }] },
  { path: "/contact", title: "Contact", sections: [{ href: "/settings", label: "Contact details & social links", icon: FileText }] },
];

export default function PagesHub() {
  const roles = useAdminUser()?.roles;
  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        title="Pages"
        description="Each website page and the CMS sections that supply its content. Page layouts are part of the website code; the content below can be edited and published here."
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {PAGES.map((p) => (
          <li key={p.path} className="rounded-2xl border border-seda-grey bg-white p-5 shadow-[0_1px_3px_rgba(3,39,30,0.06)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg font-bold text-seda-forest">{p.title}</h2>
                <p className="text-xs text-stone-500">{p.path}</p>
              </div>
              <a href={`${SITE_URL}${p.path}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-seda-forest hover:bg-seda-off">
                Preview <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <ul className="mt-3 divide-y divide-seda-grey">
              {p.sections.filter((s) => canOpen(roles, s.href)).map((s) => (
                <li key={s.href + s.label}>
                  <Link href={s.href} className="flex items-center gap-3 py-2.5 text-sm text-seda-dark hover:text-seda-green">
                    <s.icon className="h-4 w-4 text-seda-green" />
                    <span className="flex-1">{s.label}</span>
                    <ChevronRight className="h-4 w-4 text-stone-400" />
                  </Link>
                </li>
              ))}
            </ul>
            {!p.sections.some((s) => canOpen(roles, s.href)) && (
              <p className="mt-3 text-sm text-stone-500">Managed by an administrator.</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
