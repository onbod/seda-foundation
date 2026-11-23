import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = { title: "Our Vision" };

export default function VisionPage() {
  return (
    <>
      <PageHero title="Our Vision" />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="font-serif text-3xl font-medium italic leading-relaxed text-dbc-green-900 sm:text-4xl">
            “A Sierra Leone where every child has the opportunity to thrive, learn,
            and reach their full potential.”
          </p>
        </div>
      </section>
    </>
  );
}
