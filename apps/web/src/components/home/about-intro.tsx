import Link from "next/link";
import { AfricaCollage } from "@/components/africa-collage";
import { ArrowRight, ChartColumnIncreasing, Handshake, Leaf, Users } from "lucide-react";

const PILLARS = [
  { icon: Users, title: "People-Centred", body: "Improving lives and creating opportunities." },
  { icon: Leaf, title: "Sustainable", body: "Solutions for long-term and resilient impact." },
  { icon: Handshake, title: "Collaborative", body: "Working with governments, communities and partners." },
  { icon: ChartColumnIncreasing, title: "Impact-Driven", body: "Measurable change in communities across Africa." },
];

/** Homepage "About SEDA" section: text and values beside an Africa-shaped photo collage. */
export function AboutIntro() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[#0B2A1C] bg-[radial-gradient(ellipse_at_30%_20%,#13402A_0%,#0D3020_45%,#0A2418_100%)] py-20 text-white sm:py-24 lg:pb-28 lg:pt-[13rem]"
      aria-labelledby="about-intro-heading"
    >
      {/* Green curves along the bottom edge */}
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-32 -z-10 h-52 w-[46rem] rounded-[100%] bg-[#174D2C]/70" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-40 -z-10 h-56 w-[30rem] -rotate-12 rounded-[100%] bg-gradient-to-tl from-[#2F8F3E] to-[#1C5E31]" />

      <div className="mx-auto grid max-w-[100rem] items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-12 xl:px-20">
        <div className="min-w-0 lg:col-span-7">
          <p className="flex items-center gap-4 text-base font-bold uppercase tracking-[0.04em] text-white sm:text-lg">
            About SEDA
            <span className="h-0.5 w-24 rounded-full bg-[#8BE13B]" aria-hidden="true" />
          </p>
          <h2
            id="about-intro-heading"
            className="mt-5 text-balance font-serif text-[clamp(2.1rem,1.2rem+2.4vw,3.6rem)] font-extrabold leading-[1.1] tracking-tight text-white"
          >
            A Pan-African Foundation for <span className="text-[#8BE13B]">Sustainable Development.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl sm:leading-relaxed">
            The Social and Economic Development for Africa Foundation (SEDA) is a development-focused organisation
            committed to advancing sustainable social and economic development across African communities.
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90 sm:text-xl sm:leading-relaxed">
            We believe lasting progress begins with empowered people, stronger communities and opportunities that
            enable individuals and families to thrive. Through initiatives focused on agriculture, education, energy
            and social services, SEDA seeks to address critical development needs, strengthen local capacity and
            promote inclusive growth.
          </p>

          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-4">
                <Icon className="mt-0.5 h-11 w-11 shrink-0 text-[#8BE13B]" strokeWidth={1.6} aria-hidden="true" />
                <span className="w-px self-stretch bg-white/25" aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-bold text-white sm:text-xl">{title}</h3>
                  <p className="mt-1 text-base leading-snug text-white/85 sm:text-lg sm:leading-snug">{body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              href="/about"
              className="btn btn-primary btn-lg"
            >
              Learn More About SEDA <ArrowRight className="btn-arrow" aria-hidden="true" />
            </Link>
            <Link
              href="/our-work"
              className="btn btn-secondary btn-lg on-dark"
            >
              Our Approach
            </Link>
          </div>
        </div>

        {/* Africa-shaped collage (outline traced from the SEDA emblem) */}
        <div className="float-slow mx-auto w-full max-w-[17rem] sm:max-w-[22rem] md:max-w-[26rem] lg:col-span-5 lg:max-w-none">
          <AfricaCollage />
        </div>
      </div>
    </section>
  );
}
