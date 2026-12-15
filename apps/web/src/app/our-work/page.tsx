import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";
import { ArrowRight } from "lucide-react";
import type { ProgramDto } from "@dbc/types";

export const metadata: Metadata = pageMetadata({
  title: "Our Focus Areas: Agriculture, Education, Energy, Health and Social Services",
  description:
    "SEDA works across Sierra Leone in five focus areas: agriculture and food security, education, renewable energy, healthcare and social services.",
  path: "/our-work",
});

const PROGRAM_INFO: Record<string, { title: string; summary: string; points: string[]; href: string }> = {
  agriculture: {
    title: "Agriculture",
    href: "/our-work/agriculture",
    summary: "Strengthening agricultural livelihoods, food production and rural enterprise.",
    points: ["Agricultural livelihoods", "Food production", "Rural enterprise"],
  },
  education: {
    title: "Education",
    href: "/our-work/education",
    summary: "Supporting learners, teachers and skills development so communities can build capacity.",
    points: ["Learners and teachers", "Skills development", "Educational settings"],
  },
  energy: {
    title: "Energy",
    href: "/our-work/energy",
    summary: "Advocating for inclusive energy access and supporting community-led renewable energy initiatives to improve livelihoods and advance sustainable development.",
    points: ["Renewable energy", "Community energy access"],
  },
  health: {
    title: "Health",
    href: "/our-work/health",
    summary: "Promoting community health and well-being through public health education, disease prevention, nutrition programmes and community-based health initiatives, while facilitating access to essential healthcare services through partnerships with government institutions and accredited healthcare providers.",
    points: [
      "Public health education and disease prevention",
      "Maternal, child health and nutrition support",
      "Community health awareness and outreach",
      "Water, sanitation and hygiene (WASH)",
      "Mental health awareness and psychosocial support",
      "Improved access to essential healthcare services",
    ],
  },
  "social-services": {
    title: "Social Services",
    href: "/our-work/social-services",
    summary: "Promoting inclusive, community-led development by supporting vulnerable and disadvantaged populations, strengthening social protection initiatives and advancing equal opportunities, social inclusion and community participation.",
    points: [
      "Support for vulnerable and disadvantaged communities",
      "Women, children and youth empowerment",
      "Social protection and community-based support initiatives",
      "Gender equality and social inclusion",
      "Community participation and local development",
      "Advocacy for equal rights and access to essential social services",
    ],
  },
};

/** Focus area photos used when the CMS has no image. */
const FALLBACK_IMAGES: Record<string, { src: string; alt: string; position?: string }> = {
  agriculture: { src: "/images/hero/seda-community-meeting.jpg", alt: "Community members and SEDA Foundation staff gathered behind a SEDA banner at a community meeting" },
  education: { src: "/images/field/pupils-with-staff.jpg", alt: "Pupils in green school uniforms gathered with a SEDA Foundation staff member outside their school" },
  energy: { src: "/images/field/site-assessment.jpg", alt: "SEDA Foundation staff walking a community site together" },
  health: { src: "/images/field/health-mother-baby.jpg", alt: "SEDA Foundation team members in branded caps meeting a mother and her baby" },
  "social-services": { src: "/images/field/community-address.jpg", alt: "A SEDA Foundation representative speaking to parents and pupils at a community gathering" },
};

const DEFAULT_PROGRAMS = [
  { slug: "agriculture", href: "/our-work/agriculture", title: "Agriculture" },
  { slug: "education", href: "/our-work/education", title: "Education" },
  { slug: "energy", href: "/our-work/energy", title: "Energy" },
  { slug: "health", href: "/our-work/health", title: "Health" },
  { slug: "social-services", href: "/our-work/social-services", title: "Social Services" },
];

async function safePrograms(): Promise<ProgramDto[]> {
  try {
    const res = await api.programs.list();
    return res.items;
  } catch {
    return [];
  }
}

export default async function OurWorkPage() {
  const programs = await safePrograms();
  const display =
    programs.length > 0
      ? programs.map((p) => ({
          slug: p.slug,
          href: PROGRAM_INFO[p.slug]?.href ?? `/our-work/${p.slug}`,
          title: p.title,
          summary: PROGRAM_INFO[p.slug]?.summary ?? p.shortDescription ?? "",
          points: PROGRAM_INFO[p.slug]?.points ?? [],
          imageUrl: p.imageUrl ?? null,
        }))
      : DEFAULT_PROGRAMS.map((p) => ({ ...p, summary: PROGRAM_INFO[p.slug]?.summary ?? "", points: PROGRAM_INFO[p.slug]?.points ?? [], imageUrl: null }));

  return (
    <>
      <PageHero
        title="Focus Areas"
        description="SEDA's five focus areas for sustainable social and economic development: Agriculture, Education, Energy, Health and Social Services."
        image={{ src: "/images/field/team-group.jpg", position: "object-[50%_45%]" }}
      />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6 lg:px-8">
          {display.map((p, i) => {
            const text = (
              <div>
                <h2 className="text-balance font-serif text-3xl/[1.1] text-dbc-green-950 sm:text-4xl/[1.1]">
                  {p.title}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-stone-600">{p.summary}</p>
                {p.points.length > 0 && (
                  <ul className="mt-6 space-y-2.5">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-3 text-stone-700">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-dbc-gold-500" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href={p.href}
                  className="btn btn-primary btn-md mt-8"
                >
                  Explore {p.title} <ArrowRight className="btn-arrow" aria-hidden="true" />
                </Link>
              </div>
            );

            const fallback = FALLBACK_IMAGES[p.slug];
            const media = (
              <ImageFrame
                src={p.imageUrl ?? fallback?.src}
                alt={p.imageUrl ? p.title : fallback?.alt ?? p.title}
                label={`${p.title} photo`}
                hint={`/images/programme-${p.slug}.jpg`}
                position={p.imageUrl ? undefined : fallback?.position}
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="rounded-none border-0"
              />
            );

            const variant = i % 4;

            if (variant === 0) {
              // Classic split: text left, image right
              return (
                <div key={p.slug} className="grid items-center gap-10 lg:grid-cols-2">
                  {text}
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">{media}</div>
                </div>
              );
            }

            if (variant === 1) {
              // Staggered: image pulled down, overlapping the text column edge
              return (
                <div key={p.slug} className="grid items-start gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-5 lg:pt-20">{text}</div>
                  <div className="aspect-[16/10] overflow-hidden rounded-xl lg:col-span-7 lg:-mt-10">
                    {media}
                  </div>
                </div>
              );
            }

            if (variant === 2) {
              // Banner: full-width image with text card overlapping the bottom
              return (
                <div key={p.slug} className="relative">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl sm:aspect-[16/9] xl:aspect-[21/9]">
                    {media}
                  </div>
                  <div className="relative z-10 mx-4 -mt-16 rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:mx-8 sm:p-8 lg:mx-auto lg:max-w-2xl xl:absolute xl:bottom-8 xl:left-8 xl:mx-0 xl:mt-0 xl:max-w-md">
                    {text}
                  </div>
                </div>
              );
            }

            // Asymmetric: narrow tall image beside wide text column
            return (
              <div key={p.slug} className="grid items-center gap-10 lg:grid-cols-12">
                <div className="aspect-[4/3] overflow-hidden rounded-xl sm:aspect-[16/10] lg:col-span-4 lg:aspect-[3/4]">
                  {media}
                </div>
                <div className="lg:col-span-8 lg:pl-8">{text}</div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
