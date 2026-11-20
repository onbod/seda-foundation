import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Our Mission" };

export default function MissionPage() {
  return (
    <>
      <section className="bg-dbc-green-950 py-20 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h1 className="font-serif text-4xl font-bold">Our Mission</h1>
        </div>
      </section>
      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeading eyebrow="Mission" title="What drives us every day" />
          <p className="mt-8 text-xl leading-relaxed text-stone-700">
            To protect, educate and empower children and communities in Sierra Leone —
            so that every child can learn, stay safe, stay healthy, and build a better
            future for themselves and their community.
          </p>
          <p className="mt-6 leading-relaxed text-stone-600">
            We focus on children and communities in Bo District, working alongside
            families and local leaders to strengthen the systems — schools, clinics,
            households and skills pathways — that help children thrive.
          </p>
        </div>
      </section>
    </>
  );
}
