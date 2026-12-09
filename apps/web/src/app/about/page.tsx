import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  ChartColumnIncreasing,
  Earth,
  Flag,
  Handshake,
  Heart,
  HeartPulse,
  Leaf,
  Lightbulb,
  MapPin,
  Sprout,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { CONTACT_ADDRESS, pageMetadata } from "@/lib/site";
import { AfricaCollage } from "@/components/africa-collage";
import { MEMBERS } from "@/content/members";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "About the Social and Economic Development for Africa Foundation (SEDA): who we are, our vision and mission, what we seek to achieve, our approach and our board.",
  path: "/about",
});

/** Approved wording (design.json → website_content). */
const VISION =
  "A Sierra Leone, and wider Africa, in which communities are empowered to achieve sustainable social and economic well-being.";
const MISSION =
  "To design and deliver programmes that strengthen livelihoods, build institutional and community capacity, and promote inclusive social and economic development across the communities in which the Foundation operates.";

/** Photo gallery. These photographs illustrate SEDA's focus areas; they are not records of SEDA projects. */
const GALLERY = {
  feature: {
    src: "/images/hero/farming-community.jpg",
    alt: "Women tending leafy crops in a green field",
    position: "object-[30%_45%]",
  },
  tiles: [
    { src: "/images/development/youth-training.jpg", alt: "Students working at desks in a classroom", position: "object-center" },
    { src: "/images/focus-areas/energy.jpg", alt: "Solar panels installed beside homes in a village", position: "object-[60%_60%]" },
    { src: "/images/development/water-sanitation.jpg", alt: "A child drinking from a community water tap", position: "object-[50%_40%]" },
    { src: "/images/partnerships/stakeholder-meeting.jpg", alt: "Community members meeting with facilitators under the trees", position: "object-center" },
  ],
};

/**
 * Development objectives, drawn from SEDA's mission, vision, focus areas and values.
 * Confirm the final wording with SEDA before launch.
 */
const OBJECTIVES = [
  { icon: Sprout, title: "Sustainable Livelihoods", body: "Strengthen livelihoods and economic opportunity in the communities we serve." },
  { icon: Building2, title: "Community & Institutional Capacity", body: "Build the capacity of communities and local institutions to lead their own development." },
  { icon: Handshake, title: "Strategic Partnerships", body: "Work with communities, institutions and organisations towards shared goals." },
  { icon: Lightbulb, title: "Research & Innovation", body: "Learn from evidence and new ideas to improve how development is delivered." },
  { icon: HeartPulse, title: "Social Well-being", body: "Support social services that help communities live well." },
  { icon: Earth, title: "Inclusive African Development", body: "Promote inclusive social and economic development across Africa." },
];

const PRINCIPLES = [
  { icon: Users, title: "People-Centred", body: "Improving lives and creating opportunities." },
  { icon: Leaf, title: "Sustainable", body: "Solutions for long-term and resilient impact." },
  { icon: ChartColumnIncreasing, title: "Impact-Driven", body: "Focused on lasting change in communities." },
  { icon: Handshake, title: "Collaborative", body: "Working with communities, institutions and partners." },
];

/** Placeholder cards shown until confirmed board profiles are added to MEMBERS. */
const BOARD_PLACEHOLDERS = 4;

/** Lime rule + heading used by every light section on this page. */
function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="flex items-center gap-4 font-serif text-[clamp(1.9rem,1.4rem+1.6vw,2.75rem)] font-extrabold leading-tight tracking-tight text-seda-deep dark:text-white"
    >
      <span className="h-1 w-12 shrink-0 rounded-full bg-seda-lime" aria-hidden="true" />
      {children}
    </h2>
  );
}

export default function AboutPage() {
  return (
    <>
      {/* ─── A. Hero ───────────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-seda-deep text-white" aria-labelledby="about-hero-heading">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-32">
          <div className="min-w-0 lg:col-span-7">
            <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em] text-white">
              <span className="h-1 w-10 rounded-full bg-seda-lime" aria-hidden="true" />
              About SEDA
            </p>
            <h1
              id="about-hero-heading"
              className="mt-5 text-balance font-serif text-[clamp(2.4rem,1.5rem+3.2vw,4.25rem)] font-extrabold leading-[1.05] tracking-tight"
            >
              Social and Economic Development for Africa Foundation
            </h1>
            <p className="mt-5 text-balance font-serif text-xl font-bold text-seda-lime sm:text-2xl">
              A Pan-African Foundation for Sustainable Development.
            </p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
              SEDA designs and delivers programmes that strengthen livelihoods, build institutional and community
              capacity, and promote inclusive social and economic development.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/our-work"
                className="inline-flex min-h-[52px] items-center gap-3 rounded-lg bg-seda-lime px-7 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]"
              >
                Our Focus Areas <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                href="/get-involved"
                className="inline-flex min-h-[52px] items-center gap-3 rounded-lg border-2 border-white/80 px-7 text-base font-bold text-white transition-colors hover:bg-white/10"
              >
                <Handshake className="h-5 w-5" aria-hidden="true" /> Partner With Us
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[16rem] sm:max-w-[20rem] md:max-w-[24rem] lg:col-span-5 lg:max-w-[28rem]">
            <AfricaCollage priority />
          </div>
        </div>
        {/* Curved hand-off into the light gallery section */}
        <svg
          className="absolute inset-x-0 -bottom-px h-10 w-full text-[#F7F9F6] dark:text-seda-ink sm:h-16"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 64V40C360 0 1080 0 1440 40v24z" fill="currentColor" />
        </svg>
      </section>

      {/* ─── B. Our Work in Action ─────────────────────────────────────── */}
      <section className="bg-[#F7F9F6] py-16 dark:bg-seda-ink sm:py-20" aria-labelledby="gallery-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="gallery-heading">Our Work in Action</SectionHeading>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-stone-700 sm:text-lg">
            The communities, people and everyday priorities behind SEDA&apos;s focus on agriculture, education,
            energy and social services. Photographs are illustrative.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-2">
            <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-2xl shadow-sm lg:col-span-6 lg:row-span-2 lg:aspect-auto lg:min-h-[26rem]">
              <Image
                src={GALLERY.feature.src}
                alt={GALLERY.feature.alt}
                fill
                sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
                className={`object-cover ${GALLERY.feature.position}`}
              />
            </div>
            {GALLERY.tiles.map((t) => (
              <div key={t.src} className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-sm lg:col-span-3 lg:aspect-auto">
                <Image src={t.src} alt={t.alt} fill sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw" className={`object-cover ${t.position}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── C + D. Who We Are, Vision and Mission ─────────────────────── */}
      <section id="who-we-are" className="bg-white py-16 sm:py-20" aria-labelledby="who-heading">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
          <div className="lg:col-span-6">
            <SectionHeading id="who-heading">Who We Are</SectionHeading>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-700 sm:text-lg sm:leading-relaxed">
              <p>
                <strong className="font-semibold text-stone-900">The Social and Economic Development for Africa Foundation (SEDA)</strong>{" "}
                is a development foundation committed to sustainable social and economic well-being for communities in
                Sierra Leone and across Africa. We design and deliver programmes that strengthen livelihoods, build
                institutional and community capacity, and promote inclusive development.
              </p>
              <p>
                Our work is organised around our stated focus areas of Agriculture, Education, Energy and Social
                Services, and guided by the values of integrity, inclusion, accountability, excellence and partnership.
                We work with communities rather than for them.
              </p>
            </div>
            <address className="mt-6 flex items-start gap-3 not-italic text-base text-stone-700 sm:text-lg">
              <MapPin className="mt-0.5 h-6 w-6 shrink-0 text-seda-green" aria-hidden="true" />
              <span>
                <span className="font-semibold text-stone-900">Our office: </span>
                {CONTACT_ADDRESS.join(", ")}
              </span>
            </address>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <article id="vision" className="rounded-2xl bg-seda-deep p-7 text-white shadow-sm sm:p-8">
              <Target className="h-10 w-10 text-seda-lime" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-5 font-serif text-2xl font-extrabold">Our Vision</h3>
              <p className="mt-3 text-base leading-relaxed text-white/85">{VISION}</p>
            </article>
            <article id="mission" className="rounded-2xl bg-[#DDF3D0] p-7 text-seda-deep shadow-sm sm:p-8">
              <Flag className="h-10 w-10 text-seda-deep" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-5 font-serif text-2xl font-extrabold">Our Mission</h3>
              <p className="mt-3 text-base leading-relaxed text-seda-deep/85">{MISSION}</p>
            </article>
          </div>
        </div>
      </section>

      {/* ─── E. What We Seek to Achieve ────────────────────────────────── */}
      <section className="bg-[#F7F9F6] py-16 dark:bg-seda-ink sm:py-20" aria-labelledby="objectives-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="objectives-heading">What We Seek to Achieve</SectionHeading>
          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-6">
            {OBJECTIVES.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon className="h-9 w-9 text-seda-green" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold leading-snug text-stone-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── F. Our Approach ───────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-seda-deep py-16 text-white sm:py-20" aria-labelledby="approach-heading">
        <Image
          src="/images/hero/africa-landscape.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover object-bottom opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-seda-deep via-seda-deep/95 to-seda-deep/60" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
          <div className="lg:col-span-4">
            <span className="block h-1 w-12 rounded-full bg-seda-lime" aria-hidden="true" />
            <h2 id="approach-heading" className="mt-4 font-serif text-[clamp(1.9rem,1.4rem+1.6vw,2.75rem)] font-extrabold leading-tight tracking-tight">
              Our Approach
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-white/85 sm:text-lg">
              We work with communities, institutions and partners to design practical and inclusive solutions that
              support lasting development.
            </p>
            <Link
              href="/our-work"
              className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-seda-lime px-6 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]"
            >
              Learn More <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:col-span-8 xl:grid-cols-4 xl:gap-0">
            {PRINCIPLES.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className={`xl:px-6 ${i > 0 ? "xl:border-l xl:border-white/20" : ""}`}>
                <Icon className="h-10 w-10 text-seda-lime" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── G. Our Board Members ──────────────────────────────────────── */}
      <section id="board" className="bg-white py-16 sm:py-20" aria-labelledby="board-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="board-heading">Our Board Members</SectionHeading>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-stone-700 sm:text-lg">
            SEDA&apos;s Board provides strategic oversight and good governance, and holds the Foundation to its mission
            and values.
          </p>

          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-7">
            {MEMBERS.length > 0
              ? MEMBERS.map((m) => (
                  <li key={m.name} className="card-lift group overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(6,59,43,0.08)] ring-1 ring-stone-200/70">
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F9F6]">
                      {m.photo ? (
                        <Image
                          src={m.photo}
                          alt={`Portrait of ${m.name}`}
                          fill
                          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw"
                          className="object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center font-serif text-5xl font-extrabold text-seda-deep/70" aria-hidden="true">
                          {m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                        </span>
                      )}
                    </div>
                    <div className="px-4 py-5 text-center sm:px-6 sm:py-6">
                      <h3 className="font-serif text-lg font-extrabold leading-snug text-stone-900 sm:text-xl">{m.name}</h3>
                      <p className="mt-1.5 text-sm font-semibold text-seda-green sm:text-base">{m.role}</p>
                      {m.bio && <p className="mt-3 text-sm leading-relaxed text-stone-700">{m.bio}</p>}
                    </div>
                  </li>
                ))
              : Array.from({ length: BOARD_PLACEHOLDERS }, (_, i) => (
                  <li key={i} className="overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-white">
                    <div className="flex aspect-[4/5] items-center justify-center bg-[#F7F9F6] dark:bg-white/5">
                      <UserRound className="h-16 w-16 text-stone-400" strokeWidth={1.25} aria-hidden="true" />
                    </div>
                    <div className="p-5 text-center">
                      <p className="font-serif text-lg font-extrabold text-stone-600">Board member</p>
                      <p className="mt-1 text-sm text-stone-600">Profile to be confirmed</p>
                    </div>
                  </li>
                ))}
          </ul>
          {MEMBERS.length === 0 && (
            <p className="mt-6 text-sm text-stone-600">Board profiles will be published here once confirmed.</p>
          )}
        </div>
      </section>

      {/* ─── H. Closing call to action ─────────────────────────────────── */}
      <section className="bg-white pb-16 sm:pb-20" aria-labelledby="closing-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 rounded-2xl bg-seda-ink px-7 py-10 text-white sm:px-12 lg:grid-cols-12 lg:gap-8">
            <h2 id="closing-heading" className="text-balance font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-extrabold leading-tight lg:col-span-5">
              Be Part of Africa&apos;s Development Journey.
            </h2>
            <p className="text-base leading-relaxed text-white/85 lg:col-span-4 lg:border-l lg:border-white/25 lg:pl-8">
              Support SEDA&apos;s mission to promote sustainable social and economic development across African
              communities.
            </p>
            <div className="lg:col-span-3 lg:justify-self-end">
              <Link
                href="/donate"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-lg bg-seda-lime px-7 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]"
              >
                <Heart className="h-5 w-5" aria-hidden="true" /> Donate Now <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
