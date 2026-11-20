import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Our Vision" };

export default function VisionPage() {
  return (
    <>
      <section className="bg-dbc-green-950 py-20 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h1 className="font-serif text-4xl font-bold">Our Vision</h1>
        </div>
      </section>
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
