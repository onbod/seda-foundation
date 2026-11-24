import type { ReactNode } from "react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export function ProgrammePage({
  title,
  intro,
  sections,
  image,
  ctaLabel = "Support this work",
}: {
  title: string;
  intro: string;
  sections: { heading: string; body: ReactNode }[];
  image?: { src: string; alt: string };
  ctaLabel?: string;
}) {
  return (
    <>
      <PageHero
        backHref="/our-work"
        backLabel="All programmes"
        title={title}
        description={intro}
      />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.src}
              alt={image.alt}
              className="aspect-[21/9] w-full rounded-xl object-cover"
            />
          ) : (
            <ImageFrame
              label={`${title} in action`}
              hint={`/images/programme-${title.toLowerCase().replace(/[^a-z]+/g, "-")}.jpg`}
              aspect="aspect-[21/9]"
            />
          )}
        </div>
      </section>

      <section className="bg-white pb-20">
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
