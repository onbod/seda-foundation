import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

export function ProgrammePage({
  title,
  intro,
  sections,
  ctaLabel = "Support this work",
}: {
  title: string;
  intro: string;
  sections: { heading: string; body: ReactNode }[];
  ctaLabel?: string;
}) {
  return (
    <>
      <section className="bg-dbc-green-950 py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Link href="/our-work" className="inline-flex items-center gap-2 text-sm text-dbc-earth-200 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All programmes
          </Link>
          <h1 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-dbc-earth-100">{intro}</p>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="space-y-12">
            {sections.map((s) => (
              <div key={s.heading}>
                <h2 className="font-serif text-2xl font-semibold text-dbc-green-950">{s.heading}</h2>
                <div className="mt-4 space-y-4 leading-relaxed text-stone-600">{s.body}</div>
              </div>
            ))}
          </div>

          <div className="mt-16 rounded-xl bg-dbc-green-900 p-10 text-center text-white">
            <h2 className="font-serif text-2xl font-bold">Help us do more</h2>
            <p className="mx-auto mt-3 max-w-lg text-dbc-earth-100">
              Your support helps us reach more children and families across Bo District.
            </p>
            <Link
              href="/donate"
              className="mt-6 inline-flex rounded-md bg-dbc-gold-500 px-8 py-3.5 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
