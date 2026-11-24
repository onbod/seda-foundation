import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";

export interface ProgrammeSection {
  heading: string;
  body: ReactNode;
  image?: { src: string; alt: string };
  wide?: boolean;
  hideAccent?: boolean;
  center?: boolean;
}

export function ProgrammePage({
  title,
  intro,
  sections,
  ctaLabel = "Support this work",
}: {
  title: string;
  intro: string;
  sections: ProgrammeSection[];
  ctaLabel?: string;
}) {
  let imageCount = 0;

  return (
    <>
      <PageHero
        backHref="/our-work"
        backLabel="All programmes"
        title={title}
        description={intro}
      />

      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-24">
            {sections.map((s) => {
              const hasImage = !!s.image;
              const side = hasImage ? imageCount++ % 2 : 0;
              const text = (
                <div>
                  {!s.wide && !s.hideAccent && (
                    <div className="flex items-center gap-3">
                      <span className="h-px w-8 bg-dbc-green-600" />
                    </div>
                  )}
                  <h2
                    className={`font-serif text-3xl font-bold leading-tight text-dbc-green-950 sm:text-4xl ${
                      s.wide || s.center ? "mt-0 text-center" : "mt-4"
                    }`}
                  >
                    {s.heading}
                  </h2>
                  <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-600">
                    {s.body}
                  </div>
                </div>
              );

              const media = s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.image.src}
                  alt={s.image.alt}
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
              ) : null;

              if (hasImage) {
                return (
                  <div
                    key={s.heading}
                    className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                  >
                    {side === 0 ? (
                      <>
                        <div>{media}</div>
                        <div>{text}</div>
                      </>
                    ) : (
                      <>
                        <div>{text}</div>
                        <div>{media}</div>
                      </>
                    )}
                  </div>
                );
              }

              return (
                <div key={s.heading} className={s.wide ? "" : "mx-auto max-w-3xl"}>
                  {text}
                </div>
              );
            })}
          </div>

          <div className="relative mt-24 overflow-hidden rounded-2xl bg-dbc-green-950 px-8 py-14 text-center text-white sm:px-14">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-20"
              style={{ backgroundImage: "url(/images/HeaderImage2.jpg)" }}
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">Help us do more</h2>
              <p className="mx-auto mt-4 max-w-xl text-dbc-earth-100">
                Your support helps us reach more children and families across Bo District.
              </p>
              <Link
                href="/donate"
                className="mt-8 inline-flex items-center gap-2 bg-dbc-gold-500 px-8 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
              >
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
