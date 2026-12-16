"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { programsApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { FOCUS_AREAS, SITE_URL } from "@/lib/site";

/** Programmes are assigned to a focus area through their Category field. */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

export default function FocusAreasPage() {
  const [programs, setPrograms] = useState<any[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    programsApi.list({ pageSize: 200 })
      .then((r) => setPrograms(r.items))
      .catch(() => setError(true));
  }, []);

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader
        title="Focus Areas"
        description="SEDA's four official focus areas. Assign a programme to a focus area by setting its Category to the focus area's name."
        actions={
          <Link href="/programs/new" className="inline-flex items-center gap-2 rounded-xl bg-seda-lime px-4 py-2 text-sm font-semibold text-seda-dark hover:brightness-95">
            <Plus className="h-4 w-4" /> Add programme
          </Link>
        }
      />
      {error && <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Programmes couldn&rsquo;t be loaded.</p>}
      <ul className="grid gap-5 md:grid-cols-2">
        {FOCUS_AREAS.map((f) => {
          const assigned = (programs ?? []).filter((p) => p.category && norm(p.category) === norm(f.title));
          return (
            <li key={f.slug} className="overflow-hidden rounded-2xl border border-seda-grey bg-white shadow-[0_1px_3px_rgba(3,39,30,0.06)]">
              <img src={f.image} alt={f.alt} className="aspect-[16/7] w-full object-cover" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-serif text-xl font-bold text-seda-forest">{f.title}</h2>
                  <a href={`${SITE_URL}/our-work/${f.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-seda-forest hover:text-seda-green">
                    View page <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{f.summary}</p>
                <h3 className="mt-4 text-xs font-bold uppercase tracking-wider text-stone-500">Programmes</h3>
                {programs === null && !error ? (
                  <p className="mt-2 text-sm text-stone-400">Loading…</p>
                ) : assigned.length === 0 ? (
                  <p className="mt-2 text-sm text-stone-500">No programmes assigned yet.</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {assigned.map((p) => (
                      <li key={p.id}>
                        <Link href={`/programs/${p.id}/edit`} className="text-sm font-medium text-seda-dark underline-offset-4 hover:underline">
                          {p.title}
                        </Link>
                        {!p.isActive && <span className="ml-2 text-xs text-stone-500">(hidden)</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm text-stone-500">
        The focus-area page text and photos are part of the website code. Ask the web team to change them.
      </p>
    </div>
  );
}
