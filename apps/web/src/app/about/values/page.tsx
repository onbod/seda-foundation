import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Our Values" };

const VALUES = [
  {
    title: "Child-centred care",
    description:
      "Every decision starts with the child's wellbeing, dignity and best interests.",
  },
  {
    title: "Accountability & transparency",
    description:
      "We are open about what we do, how resources are used, and the results we achieve.",
  },
  {
    title: "Community participation",
    description:
      "Communities lead. We listen, co-design and walk alongside — never impose.",
  },
  {
    title: "Equity & inclusion",
    description:
      "Every child deserves support regardless of background, gender or circumstance.",
  },
  {
    title: "Sustainability",
    description:
      "We build systems and skills that last beyond any single project or donor.",
  },
];

export default function ValuesPage() {
  return (
    <>
      <section className="bg-dbc-green-950 py-20 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h1 className="font-serif text-4xl font-bold">Our Values</h1>
        </div>
      </section>
      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <SectionHeading
            align="center"
            eyebrow="Values"
            title="The principles behind our work"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-lg border border-stone-200 bg-white p-6">
                <h3 className="font-serif text-lg font-semibold text-dbc-green-900">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
