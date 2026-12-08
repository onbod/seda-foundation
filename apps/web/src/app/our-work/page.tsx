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
  title: "What We Do",
  description:
    "Dream Big for Children's programmes: education, child protection, health & well-being, empowerment and faith-based community development in Bo District, Sierra Leone.",
  path: "/our-work",
});

const PROGRAM_INFO: Record<string, { title: string; summary: string; points: string[]; href: string }> = {
  education: {
    title: "Education",
    href: "/our-work/education",
    summary:
      "Helping children stay in school with the materials, uniforms and support they need to learn and remain enrolled.",
    points: [
      "School materials and learning supplies",
      "Uniforms and essential learning resources",
      "Supporting school participation and retention",
      "Helping children continue their education",
    ],
  },
  "child-protection": {
    title: "Child Protection",
    href: "/our-work/child-protection",
    summary:
      "Keeping children safe through prevention, counselling and family strengthening.",
    points: [
      "Child protection prevention",
      "Counselling and psychosocial support",
      "Family strengthening",
      "Child safety and wellbeing",
    ],
  },
  "health-and-well-being": {
    title: "Health & Well-being",
    href: "/our-work/health",
    summary:
      "Supporting children's health through nutrition, basic healthcare and hygiene education.",
    points: [
      "Nutrition support",
      "Basic healthcare access",
      "Hygiene education",
      "Health and wellbeing for children and families",
    ],
  },
  health: {
    title: "Health & Well-being",
    href: "/our-work/health",
    summary:
      "Supporting children's health through nutrition, basic healthcare and hygiene education.",
    points: [
      "Nutrition support",
      "Basic healthcare access",
      "Hygiene education",
      "Health and wellbeing for children and families",
    ],
  },
  empowerment: {
    title: "Empowerment",
    href: "/our-work/empowerment",
    summary:
      "Building skills and livelihoods that strengthen parents, families and young people.",
    points: [
      "Skills training",
      "Livelihood support",
      "Supporting parents and families",
      "Pathways to economic resilience",
    ],
  },
  faith: {
    title: "Faith, Unity & Community Development",
    href: "/our-work/faith",
    summary:
      "Nurturing spiritual growth, religious harmony and community development alongside our other programmes.",
    points: [
      "Faith-based community development",
      "Promoting religious harmony and mutual respect",
      "Church and ministry partnerships",
      "Community leadership and youth engagement",
    ],
  },
};

/** Programme photos used when the CMS has no image for a programme. */
const FALLBACK_IMAGES: Record<string, { src: string; alt: string; position?: string }> = {
  education: { src: "/images/Edu104.jpg", alt: "Schoolchildren in uniform gathered outdoors" },
  "child-protection": { src: "/images/child104.jpeg", alt: "Children supported by our child protection work" },
  "health-and-well-being": { src: "/images/Health101.jpg", alt: "Community health outreach" },
  health: { src: "/images/Health101.jpg", alt: "Community health outreach" },
  empowerment: { src: "/images/Emp001.jpg", alt: "Skills training for parents and young people", position: "object-[50%_35%]" },
  faith: { src: "/images/Devp101.jpg", alt: "Community gathering" },
};

const DEFAULT_PROGRAMS = [
  { slug: "education", href: "/our-work/education", title: "Education" },
  { slug: "child-protection", href: "/our-work/child-protection", title: "Child Protection" },
  { slug: "health-and-well-being", href: "/our-work/health", title: "Health & Well-being" },
  { slug: "empowerment", href: "/our-work/empowerment", title: "Empowerment" },
  { slug: "faith", href: "/our-work/faith", title: "Faith, Unity & Community Development" },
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
        title="What We Do"
        description="Programmes that help children and communities in Bo District learn, stay safe, stay healthy and build stronger futures."
        image={{ src: "/images/Agri105.jpeg", position: "object-[50%_55%]" }}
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
                  className="mt-8 inline-flex items-center gap-2 rounded-md bg-dbc-green-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-dbc-green-800"
                >
                  Explore {p.title} <ArrowRight className="h-4 w-4" />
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
