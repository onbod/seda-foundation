import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, GraduationCap, Users } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = pageMetadata({
  title: "Get Involved",
  description:
    "Ways to support Dream Big for Children: donate, partner as an organisation, or support skills training.",
  path: "/get-involved",
});

export default function GetInvolvedPage() {
  return (
    <>
      <PageHero
        title="Get Involved"
        description="There are many ways to support children and communities in Bo District."
        image={{ src: "/images/community-engagement101.jpg", position: "object-[50%_50%]" }}
      />

      {/* ─── Ways to help: bento, weighted by importance ──────────────── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">
              Choose how you want to make a difference
            </h2>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-12">
            {/* Feature: donation */}
            <Link
              href="/donate"
              className="group relative isolate flex min-h-[24rem] flex-col justify-end overflow-hidden bg-dbc-green-950 p-8 text-white md:col-span-2 lg:col-span-7 lg:min-h-[34rem] lg:p-10"
            >
              <Image
                src="/images/HeaderImage2.jpg"
                alt="Children playing together with balloons"
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/60 to-transparent" aria-hidden="true" />
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-dbc-gold-300">Give</p>
              <h3 className="mt-3 font-serif text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)] leading-[1.02]">Give a donation</h3>
              <p className="mt-4 max-w-md text-base leading-relaxed text-dbc-earth-100">
                Support our work directly. Your gift helps children learn, stay safe and thrive.
              </p>
              <span className="mt-6 inline-flex min-h-[48px] w-fit items-center gap-2 bg-dbc-gold-500 px-6 text-sm font-semibold text-dbc-green-950 transition-colors group-hover:bg-dbc-gold-400">
                Donate Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>

            {/* Child sponsorship: portrait photo beside text */}
            <Link
              href="/child-sponsorship"
              className="group flex flex-col overflow-hidden bg-dbc-earth-50 md:col-span-2 lg:col-span-5"
            >
              <div className="relative aspect-[16/9] md:aspect-[21/9] lg:aspect-auto lg:min-h-[14rem] lg:flex-1">
                <Image
                  src="/images/child102.jpeg"
                  alt="Children supported through child sponsorship"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-[50%_30%]"
                />
              </div>
              <div className="flex flex-col p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-dbc-green-700">Sponsor</p>
                <h3 className="mt-2 font-serif text-2xl leading-tight text-dbc-green-950 sm:text-3xl">Child Sponsorship</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                  Sponsor a child&apos;s education, healthcare, and development through our family-centred programme.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-800">
                  Sponsor a Child <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </Link>

            {/* Partnership routes: type-led */}
            <Link href="/contact" className="group flex flex-col border border-stone-300 p-6 transition-colors hover:border-dbc-green-700 sm:p-8 lg:col-span-6">
              <Users className="h-7 w-7 text-dbc-green-700" aria-hidden="true" />
              <h3 className="mt-6 font-serif text-2xl leading-tight text-dbc-green-950">Organisations &amp; institutions</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                Partner with us to support school-year programmes, child protection work, or livelihood cohorts.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-800">
                Contact Us <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
            <Link href="/contact" className="group flex flex-col bg-dbc-gold-400 p-6 text-dbc-green-950 transition-colors hover:bg-dbc-gold-300 sm:p-8 lg:col-span-6">
              <GraduationCap className="h-7 w-7" aria-hidden="true" />
              <h3 className="mt-6 font-serif text-2xl leading-tight">Skills training partners</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed">
                Help bring vocational and skills training opportunities to parents and young people in our communities.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">
                Partner With Us <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Spread the word: type-led band ───────────────────────────── */}
      <section className="bg-dbc-earth-50 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">Spread the word</h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-lg leading-relaxed text-stone-600">
              Follow our stories and share them. Awareness helps communities grow and
              supporters find us.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/stories" className="inline-flex min-h-[48px] items-center rounded-md border border-dbc-green-700 px-6 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
                Read Stories
              </Link>
              <Link href="/news" className="inline-flex min-h-[48px] items-center rounded-md border border-dbc-green-700 px-6 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
                Latest News
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
