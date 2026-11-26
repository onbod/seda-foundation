import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export const metadata: Metadata = { title: "Our Values" };

const VALUES = [
  {
    title: "Compassion",
    description:
      "We approach our work with empathy and care, recognising the unique needs of each child.",
  },
  {
    title: "Equity",
    description:
      "We believe in equal opportunities for all children, regardless of their background or abilities.",
  },
  {
    title: "Empowerment",
    description:
      "We empower children to dream big, supporting their growth and development.",
  },
  {
    title: "Collaboration",
    description:
      "We collaborate with partners, government agencies, and NGOs to maximise our impact.",
  },
  {
    title: "Resilience",
    description:
      "We remain steadfast in our commitment to creating a brighter future for Sierra Leone's youth.",
  },
  {
    title: "Independence",
    description:
      "We are independent of any religious and political affiliation and other groups that exist on discrimination against others.",
  },
  {
    title: "Accountability",
    description:
      "We are committed to using resources effectively and being accountable to our beneficiaries and donors.",
  },
];

export default function ValuesPage() {
  return (
    <>
      <PageHero title="Our Values" />
      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <SectionHeading
            align="center"
            eyebrow="Values"
            title="The principles behind our work"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-lg border border-stone-200 bg-white p-6">
                <h3 className="font-serif text-lg font-semibold text-dbc-green-900">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{v.description}</p>
              </div>
            ))}
          </div>
          <ImageFrame
            label="Community participation"
            hint="/images/values-community.jpg"
            aspect="aspect-[21/9]"
            className="mt-14"
          />
        </div>
      </section>
    </>
  );
}
