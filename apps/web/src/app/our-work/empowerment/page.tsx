import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Empowerment",
  description:
    "DBC's empowerment programme builds skills and livelihoods for parents, families and young people in Bo District, Sierra Leone.",
  path: "/our-work/empowerment",
});

export default function EmpowermentPage() {
  return (
    <ProgrammePage
      heroImage={{ src: "/images/Emp003.jpg", position: "object-top" }}
      title="Empowerment"
      intro="When parents and young people have skills and livelihoods, whole families thrive. We build pathways to economic resilience."
      sections={[
        {
          heading: "What we do",
          image: { src: "/images/Emp001.jpg", alt: "Skills training for parents and young people", orientation: "portrait" },
          body: (
            <>
              <p>
                Empowerment means equipping parents, caregivers and young people with
                skills that create lasting opportunities for their families.
              </p>
              <p>
                Through skills training and livelihood support, we help families
                build resilience and invest in their children's futures.
              </p>
            </>
          ),
        },
        {
          heading: "How it helps",
          image: { src: "/images/Emp002.jpg", alt: "Livelihood support for families" },
          body: (
            <ul className="list-disc space-y-2 pl-6">
              <li>Vocational and skills training</li>
              <li>Livelihood support for families</li>
              <li>Supporting parents and caregivers</li>
              <li>Pathways to economic resilience</li>
            </ul>
          ),
        },
        {
          heading: "Why it matters",
          image: { src: "/images/Emp003.jpg", alt: "Empowered families building a better future" },
          body: (
            <p>
              A family with stable income and skills can keep children in school,
              afford healthcare and plan for the future. Empowerment lifts
              generations.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Help us do more",
        description: "Your support helps us reach more children and families across Bo District.",
        linkText: "Donation",
        linkHref: "/donate",
      }}
    />
  );
}
