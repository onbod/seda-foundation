import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExpandableText } from "@/components/expandable-text";
import {
  ArrowRight,
  Award,
  Building2,
  Earth,
  Flag,
  GraduationCap,
  Handshake,
  Heart,
  HeartPulse,
  Lightbulb,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
  Sprout,
  Sun,
  Target,
  Users,
} from "lucide-react";
import { CONTACT_ADDRESS, pageMetadata } from "@/lib/site";
import { AfricaCollage } from "@/components/africa-collage";
import { BoardGrid } from "@/components/board-members";

export const metadata: Metadata = pageMetadata({
  title: "About SEDA: NGO in Sierra Leone since 2016",
  description:
    "SEDA (Social and Economic Development for Africa) is a non-profit NGO in Freetown advancing sustainable development in Sierra Leone and Africa since 2016.",
  path: "/about",
});

/** Wording from the SEDA organisational profile. */
const VISION =
  "A Sierra Leone, and wider Africa, in which communities are empowered to achieve sustainable social and economic well-being.";
const MISSION =
  "To design and deliver programmes that strengthen livelihoods, build institutional and community capacity, and promote inclusive social and economic development across the communities in which we operate.";

/** Photo gallery: SEDA's own field photographs. */
const GALLERY = {
  feature: {
    src: "/images/field/outreach-mother-child.jpg",
    alt: "SEDA Foundation team members greeting a mother carrying her baby during a community visit",
    position: "object-[55%_40%]",
  },
  tiles: [
    { src: "/images/field/school-visit-pupils.jpg", alt: "SEDA Foundation staff walking among pupils outside their school", position: "object-center" },
    { src: "/images/field/school-visit-laughter.jpg", alt: "SEDA Foundation staff sharing a laugh with pupils during a school visit", position: "object-[30%_40%]" },
    { src: "/images/field/planning-meeting.jpg", alt: "SEDA Foundation staff and community members planning together around a table", position: "object-[35%_40%]" },
    { src: "/images/field/team-outreach.jpg", alt: "SEDA Foundation team members talking with teachers during a school visit", position: "object-center" },
  ],
};

/** SEDA's own group photographs, shown whole (never cropped) in the "Together on the Ground" section. */
const GROUP_PHOTOS = [
  {
    src: "/images/field/seda-team-group.jpg",
    width: 1600,
    height: 1102,
    alt: "Group photo of the SEDA Foundation team and partners standing together in a community hall",
    caption: "The SEDA Foundation team with partners and community leaders.",
  },
  {
    src: "/images/field/community-meeting-group.jpg",
    width: 1600,
    height: 1200,
    alt: "Community members and SEDA staff gathered behind a table with a SEDA banner at a community meeting",
    caption: "A SEDA community meeting, bringing residents and local stakeholders together.",
  },
];

/** The six interconnected development areas. */
const AREAS = [
  {
    icon: Sprout,
    title: "Agriculture and Food Security",
    body: "Supporting farmers, agricultural enterprises and rural communities through sustainable farming, modern agricultural practices, food security initiatives, agribusiness development and improved access to markets.",
  },
  {
    icon: GraduationCap,
    title: "Education and Skills Development",
    body: "Promoting access to quality and inclusive education through educational support, scholarships, vocational training, digital literacy, skills development and improved learning facilities.",
  },
  {
    icon: HeartPulse,
    title: "Health, Public Health and Community Well-being",
    body: "Promoting community health and well-being through public health awareness, disease prevention, health education, nutrition programmes, maternal and child health support, sanitation, hygiene and community-based health initiatives. Facilitating access to essential healthcare services through partnerships with government health departments, public health institutions and accredited healthcare providers, with particular focus on vulnerable and underserved communities.",
  },
  {
    icon: Sun,
    title: "Energy and Renewable Solutions",
    body: "Facilitating access, promoting energy equity, supporting community-led energy initiatives and improving energy access through renewable energy solutions, solar power, rural electrification, clean cooking and energy-efficient technologies.",
  },
  {
    icon: Users,
    title: "Social Services and Community Development",
    body: "Supporting and empowering vulnerable communities, including women, children, young people and disadvantaged populations, through inclusive social protection programmes, community-based support initiatives, youth development, gender equality and improved access to essential services. Promoting social inclusion, equal opportunities, community participation and improved living conditions for all.",
  },
  {
    icon: Building2,
    title: "Community-Led Development and Institutional Capacity",
    body: "Promoting community-led infrastructure development and institutional strengthening through partnerships, capacity building and collaborative development initiatives. Supporting communities and local institutions in identifying development priorities, mobilising resources and advancing sustainable infrastructure projects that improve access to essential services, strengthen local governance and create opportunities for socio-economic development.",
  },
];

const PRINCIPLES = [
  { icon: Users, title: "Community empowerment", body: "Placing communities at the centre of development planning and implementation." },
  { icon: Recycle, title: "Sustainable solutions", body: "Promoting initiatives that create lasting social, economic and environmental benefits." },
  { icon: Handshake, title: "Partnerships", body: "Working with institutions and stakeholders to maximise resources and development impact." },
  { icon: Building2, title: "Capacity building", body: "Strengthening individuals, communities and institutions to manage their own development." },
  { icon: Lightbulb, title: "Innovation", body: "Encouraging new ideas, technology and practical solutions to development challenges." },
  { icon: ShieldCheck, title: "Accountability", body: "Maintaining transparency, integrity and responsible management of resources." },
];

const VALUES = [
  { icon: ShieldCheck, title: "Integrity", body: "Acting honestly, ethically and transparently." },
  { icon: Users, title: "Inclusion", body: "Promoting equal opportunities and non-discrimination." },
  { icon: Scale, title: "Accountability", body: "Remaining responsible to communities, partners and stakeholders." },
  { icon: Award, title: "Excellence", body: "Pursuing professionalism and high standards in our work." },
  { icon: Handshake, title: "Partnership", body: "Building strong and meaningful development relationships." },
];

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
              Social and Economic Development for Africa (SEDA) Foundation
            </h1>
            <p className="mt-5 text-balance font-serif text-xl font-bold text-seda-lime sm:text-2xl">
              Empowering Communities. Transforming Lives. Building a Sustainable Africa.
            </p>
            <div className="mt-5 max-w-xl space-y-4 text-lg leading-relaxed text-white/85">
              <p>
                The SEDA Foundation is a non-governmental organisation (NGO) established in 2016 to support vulnerable
                communities. It exists to give back to these communities, creating sustainable development and adding
                lasting value to society as a whole.
              </p>
              <p>
                SEDA works to improve livelihoods, expand opportunities and strengthen communities
                through strategic interventions in agriculture, education, healthcare, renewable energy, infrastructure
                and essential social services.
              </p>
            </div>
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
          <div className="float-slow mx-auto w-full max-w-[16rem] sm:max-w-[20rem] md:max-w-[24rem] lg:col-span-5 lg:max-w-[28rem]">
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
            The communities, people and everyday priorities behind SEDA&apos;s work in agriculture, education,
            health, energy, social services and infrastructure.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-2">
            <div className="img-zoom relative col-span-2 aspect-[4/3] overflow-hidden rounded-2xl shadow-sm lg:col-span-6 lg:row-span-2 lg:aspect-auto lg:min-h-[26rem]">
              <Image
                src={GALLERY.feature.src}
                alt={GALLERY.feature.alt}
                fill
                sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
                className={`object-cover ${GALLERY.feature.position}`}
              />
            </div>
            {GALLERY.tiles.map((t) => (
              <div key={t.src} className="img-zoom relative aspect-[4/3] overflow-hidden rounded-2xl shadow-sm lg:col-span-3 lg:aspect-auto">
                <Image src={t.src} alt={t.alt} fill sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw" className={`object-cover ${t.position}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── B2. Together on the Ground (group photos) ──────────────────── */}
      <section className="bg-white pt-16 sm:pt-20" aria-labelledby="together-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="together-heading">Together on the Ground</SectionHeading>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-stone-700 sm:text-lg">
            SEDA&apos;s team, partners and community members, working side by side in Sierra Leone.
          </p>

          <div className="mt-10 space-y-6 sm:space-y-8">
            {GROUP_PHOTOS.map((p) => (
              <figure key={p.src} className="overflow-hidden rounded-2xl bg-[#F7F9F6] shadow-sm ring-1 ring-stone-200/70">
                <Image
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  sizes="(min-width: 1280px) 1216px, 100vw"
                  className="h-auto w-full"
                />
                <figcaption className="px-5 py-4 text-sm font-semibold text-stone-700 sm:px-6 sm:text-base">
                  {p.caption}
                </figcaption>
              </figure>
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
                SEDA is a Sierra Leone-registered non-governmental organisation with a vision of a more prosperous, inclusive
                and sustainable Africa.
              </p>
              <p>
                We believe that meaningful development begins when people have access to the opportunities, resources,
                knowledge and essential services they need to improve their lives.
              </p>
              <p>
                Our approach brings together communities, government institutions, development partners, civil society
                and the private sector to identify challenges, develop practical solutions and support initiatives that
                deliver sustainable results.
              </p>
              <p>
                While our primary focus is Sierra Leone, our vision extends across Africa, where we aspire to contribute
                to inclusive development through collaboration, innovation and strategic partnerships.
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

      {/* ─── D2. Our Founder and Our Leadership ─────────────────────────── */}
      <section id="founder-leadership" className="bg-white pb-16 sm:pb-20" aria-labelledby="founder-heading">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">
          {[
            {
              id: "founder-heading",
              heading: "Our Founder",
              photo: "/images/members/alhaji-sesay-2026.jpg",
              alt: "Alhaji Abu Sesay, Chairman and founder of the SEDA Foundation",
              name: "Alhaji Abu Sesay",
              role: "Chairman and Founder",
              paragraphs: [
                "The Foundation was founded by its Chairman, Alhaji Abu Sesay, a respected black entrepreneur and established businessman in Sierra Leone. Raised in a vulnerable community himself, he credits the role models in his family with instilling in him the values of community, family and social responsibility.",
                "Alhaji Sesay, who hails from Magburaka, has long been a strong advocate for the development of his home region. Through his business interests and his personal involvement, he has contributed to many community-based projects. For the past ten years he has campaigned for an integrated development project combining a school, agriculture and energy to serve the people of Magburaka.",
              ],
            },
            {
              id: "leadership-heading",
              heading: "Our Leadership",
              photo: "/images/members/yusmeli-gonzalez-2026.jpg",
              alt: "Dr Yusmelis Gonzalez, head of the SEDA Foundation",
              name: "Dr Yusmelis Gonzalez",
              role: "Head of the Foundation",
              paragraphs: [
                "The Foundation is headed by Dr Yusmelis Gonzalez, Alhaji Sesay's partner. Dr Gonzalez has a special interest in community health and education. Her experience with vulnerable communities in other African countries and in Latin America enables her to direct funding strategically towards projects that deliver a measurable impact where they are based.",
                "She is also committed to eradicating illiteracy and widening access to basic education. Her firm belief that knowledge is the key not only to individual success but to the wider development of communities is reflected in the Foundation's funding of tertiary education bursaries.",
              ],
            },
          ].map((p) => (
            <article
              key={p.id}
              aria-labelledby={p.id}
              className="rounded-2xl bg-[#F7F9F6] p-6 ring-1 ring-stone-200/70 sm:p-8"
            >
              <SectionHeading id={p.id}>{p.heading}</SectionHeading>
              <div className="mt-6 flex items-center gap-4">
                <Image
                  src={p.photo}
                  alt={p.alt}
                  width={128}
                  height={128}
                  className="h-24 w-24 shrink-0 rounded-full sm:h-32 sm:w-32 object-cover object-top ring-2 ring-seda-lime"
                />
                <div>
                  <p className="font-serif text-lg font-extrabold text-stone-900">{p.name}</p>
                  <p className="text-sm font-semibold text-seda-green">{p.role}</p>
                </div>
              </div>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-stone-700 sm:text-lg sm:leading-relaxed">
                {p.paragraphs.map((t) => (
                  <p key={t.slice(0, 24)}>{t}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── E. What We Do ────────────────────────────────────────────── */}
      <section id="what-we-do" className="bg-[#F7F9F6] py-16 dark:bg-seda-ink sm:py-20" aria-labelledby="what-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="what-heading">What We Do</SectionHeading>
          <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-stone-700 sm:text-lg">
            <p>
              Through partnerships, community engagement and sustainable development initiatives, we seek to address
              pressing social and economic challenges while creating opportunities for individuals and communities to
              achieve long-term sustainable impact.
            </p>
            <p>SEDA focuses on six interconnected development areas:</p>
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AREAS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 dark:bg-white/5 dark:ring-white/10 sm:p-7">
                <div className="flex items-center justify-between">
                  <Icon className="h-9 w-9 text-seda-green" strokeWidth={1.6} aria-hidden="true" />
                  <span className="font-serif text-3xl font-extrabold text-seda-green/30" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold leading-snug text-stone-900">{title}</h3>
                <ExpandableText text={body} className="mt-2 text-sm leading-relaxed text-stone-700" />
              </li>
            ))}
          </ol>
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
              We believe sustainable development requires more than short-term interventions. It demands practical
              solutions, strong partnerships and active community participation.
            </p>
            <Link
              href="/our-work"
              className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-seda-lime px-6 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]"
            >
              Learn More <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-3" aria-label="Our approach is guided by">
            {PRINCIPLES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="border-t border-white/20 pt-5">
                <Icon className="h-10 w-10 text-seda-lime" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── G. Our Core Values ────────────────────────────────────────── */}
      <section id="values" className="bg-white py-16 sm:py-20" aria-labelledby="values-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="values-heading">Our Core Values</SectionHeading>
          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
            {VALUES.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon className="h-9 w-9 text-seda-green" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold leading-snug text-stone-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── H. Commitment, partnerships and reach ─────────────────────── */}
      <section className="bg-[#F7F9F6] py-16 dark:bg-seda-ink sm:py-20" aria-labelledby="commitment-heading">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-3 lg:gap-10 lg:px-8">
          <div>
            <Target className="h-9 w-9 text-seda-green" strokeWidth={1.6} aria-hidden="true" />
            <h2 id="commitment-heading" className="mt-4 font-serif text-2xl font-extrabold leading-tight text-seda-deep dark:text-white">
              Our Commitment to Africa&apos;s Development
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-700">
              <p>
                SEDA&apos;s priorities support the achievement of the United Nations Sustainable Development Goals,
                particularly those relating to poverty reduction, food security, healthcare, education, gender equality,
                clean energy, economic growth, infrastructure and global partnerships.
              </p>
              <p>
                We are committed to contributing to a future in which communities have better opportunities, stronger
                institutions, improved essential services and the capacity to drive their own development.
              </p>
            </div>
          </div>
          <div>
            <Handshake className="h-9 w-9 text-seda-green" strokeWidth={1.6} aria-hidden="true" />
            <h2 className="mt-4 font-serif text-2xl font-extrabold leading-tight text-seda-deep dark:text-white">
              Partnerships and Collaboration
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-700">
              <p className="font-semibold text-stone-900">Sustainable development is a shared responsibility.</p>
              <p>
                SEDA welcomes partnerships and collaboration with national governments, local authorities, international
                development agencies, UN institutions, NGOs, philanthropic organisations, private sector institutions,
                research bodies and other stakeholders committed to social and economic transformation.
              </p>
              <p>
                We seek to mobilise financial, technical and material resources to support impactful development
                programmes and expand opportunities for underserved communities.
              </p>
            </div>
          </div>
          <div>
            <Earth className="h-9 w-9 text-seda-green" strokeWidth={1.6} aria-hidden="true" />
            <h2 className="mt-4 font-serif text-2xl font-extrabold leading-tight text-seda-deep dark:text-white">
              Our Geographical Reach
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-700">
              <p>
                SEDA&apos;s primary area of operation is Sierra Leone, with the ambition to support and collaborate on
                development initiatives in other African countries, subject to the necessary regulatory approvals.
              </p>
              <p>
                Our long-term vision is to contribute to a stronger, more inclusive and prosperous African continent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── I. Our Board Members ──────────────────────────────────────── */}
      <section id="board" className="bg-white py-16 sm:py-20" aria-labelledby="board-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="board-heading">Our Board Members</SectionHeading>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-stone-700 sm:text-lg">
            SEDA&apos;s Board provides strategic oversight and good governance, and holds the Foundation to its mission
            and values.
          </p>

          <div className="mt-10">
            <BoardGrid />
          </div>
        </div>
      </section>

      {/* ─── J. Closing call to action ─────────────────────────────────── */}
      <section className="bg-white pb-16 sm:pb-20" aria-labelledby="closing-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 rounded-2xl bg-seda-ink px-7 py-10 text-white sm:px-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <h2 id="closing-heading" className="text-balance font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-extrabold leading-tight">
                Join Us in Building a Better Africa
              </h2>
              <div className="mt-4 space-y-3 text-base leading-relaxed text-white/85">
                <p>
                  Together, we can create opportunities, strengthen communities and deliver sustainable solutions to
                  Africa&apos;s development challenges.
                </p>
                <p>
                  Whether you are a development partner, donor, government institution, corporate organisation or
                  individual who shares our vision, we welcome opportunities to collaborate.
                </p>
                <p className="font-semibold text-seda-lime">
                  Partner with SEDA. Together, we can make a lasting difference.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
              <Link
                href="/get-involved"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-lg bg-seda-lime px-7 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]"
              >
                <Handshake className="h-5 w-5" aria-hidden="true" /> Partner With Us
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-lg border-2 border-white/80 px-7 text-base font-bold text-white transition-colors hover:bg-white/10"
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
