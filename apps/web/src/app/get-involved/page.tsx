import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Users, GraduationCap, Baby, ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Ways to support Dream Big for Children: donate, partner as an organisation, or support skills training.",
};

const WAYS = [
  {
    icon: Heart,
    title: "Give a donation",
    description:
      "Support our work directly. Your gift helps children learn, stay safe and thrive.",
    href: "/donate",
    cta: "Donate Now",
  },
  {
    icon: Baby,
    title: "Child Sponsorship",
    description:
      "Sponsor a child's education, healthcare, and development through our family-centred programme.",
    href: "/child-sponsorship",
    cta: "Sponsor a Child",
  },
  {
    icon: Users,
    title: "Organisations & institutions",
    description:
      "Partner with us to support school-year programmes, child protection work, or livelihood cohorts.",
    href: "/contact",
    cta: "Contact Us",
  },
  {
    icon: GraduationCap,
    title: "Skills training partners",
    description:
      "Help bring vocational and skills training opportunities to parents and young people in our communities.",
    href: "/contact",
    cta: "Partner With Us",
  },
];

export default function GetInvolvedPage() {
  return (
    <>
      <PageHero
        title="Get Involved"
        description="There are many ways to support children and communities in Bo District."
      />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Ways to help"
            title="Choose how you want to make a difference"
          />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {WAYS.map((w) => (
              <div key={w.title} className="flex flex-col rounded-lg border border-stone-200 bg-white p-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
                  <w.icon className="h-6 w-6" />
                </div>
                <h2 className="mt-6 font-serif text-xl font-semibold text-dbc-green-950">{w.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">{w.description}</p>
                <Link
                  href={w.href}
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                >
                  {w.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <ImageFrame
            label="Volunteers and supporters"
            hint="/images/get-involved.jpg"
            aspect="aspect-[21/9]"
          />
        </div>
      </section>

      <section className="bg-dbc-earth-50 pb-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-2xl font-bold text-dbc-green-950">Spread the word</h2>
          <p className="mt-4 text-stone-600">
            Follow our stories and share them. Awareness helps communities grow and
            supporters find us.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link href="/stories" className="rounded-md border border-dbc-green-700 px-6 py-3 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
              Read Stories
            </Link>
            <Link href="/news" className="rounded-md border border-dbc-green-700 px-6 py-3 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
              Latest News
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
