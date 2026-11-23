import type { Metadata } from "next";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import type { PartnerDto } from "@dbc/types";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Organisations partnering with Dream Big for Children to support children in Bo District, Sierra Leone.",
};

async function getPartners(): Promise<PartnerDto[]> {
  try {
    const res = await api.partners.list();
    return res.items;
  } catch {
    return [];
  }
}

export default async function PartnersPage() {
  const partners = await getPartners();

  return (
    <>
      <PageHero
        title="Our Partners"
        description="We work alongside organisations that share our commitment to children in Sierra Leone."
      />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {partners.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {partners.map((p) => (
                <div key={p.id} className="flex flex-col rounded-lg border border-stone-200 bg-white p-8 text-center">
                  {p.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.logoUrl} alt={`${p.name} logo`} className="mx-auto h-16 w-auto object-contain" />
                  ) : (
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-dbc-green-100 font-serif text-xl font-bold text-dbc-green-800">
                      {p.name.charAt(0)}
                    </div>
                  )}
                  <h2 className="mt-4 font-serif text-lg font-semibold text-dbc-green-950">{p.name}</h2>
                  {p.description && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{p.description}</p>
                  )}
                  {p.website && (
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                    >
                      Visit website →
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl text-center">
              <SectionHeading
                title="Partner profiles coming soon"
                description="We're preparing to share details about our partnerships. Contact us to learn about collaborating with Dream Big for Children."
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
