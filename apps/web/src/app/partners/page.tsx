import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Organisations partnering with Dream Big for Children to support children in Bo District, Sierra Leone.",
};

export default function PartnersPage() {

  return (
    <>
      <PageHero
        title="Our Partners"
        description="We work alongside organisations that share our commitment to children in Sierra Leone."
      />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col rounded-lg border border-stone-200 bg-white p-8 text-center">
              <img src="/images/nehado-logo.jpg" alt="NEHADO logo" className="mx-auto h-20 w-auto object-contain" />
              <h2 className="mt-4 font-serif text-lg font-semibold text-dbc-green-950">NEHADO</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">Partnering to support community development and child welfare initiatives.</p>
            </div>
            <div className="flex flex-col rounded-lg border border-stone-200 bg-white p-8 text-center">
              <img src="/images/sos-logo.jpg" alt="SOS Children's Villages logo" className="mx-auto h-20 w-auto object-contain" />
              <h2 className="mt-4 font-serif text-lg font-semibold text-dbc-green-950">SOS Children's Villages</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">International organization collaborating to enhance child protection and care.</p>
            </div>
            <div className="flex flex-col rounded-lg border border-stone-200 bg-white p-8 text-center">
              <img src="/images/morning-star-logo.jpg" alt="Morning Star Clinic logo" className="mx-auto h-20 w-auto object-contain" />
              <h2 className="mt-4 font-serif text-lg font-semibold text-dbc-green-950">Morning Star Clinic</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">Healthcare partner providing medical services and community health support.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
