import type { Metadata } from "next";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = {
  title: "Empowerment",
  description:
    "DBC's empowerment programme builds skills and livelihoods for parents, families and young people in Bo District, Sierra Leone.",
};

export default function EmpowermentPage() {
  return (
    <ProgrammePage
      title="Empowerment"
      intro="When parents and young people have skills and livelihoods, whole families thrive. We build pathways to economic resilience."
      sections={[
        {
          heading: "What we do",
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
          body: (
            <p>
              A family with stable income and skills can keep children in school,
              afford healthcare and plan for the future. Empowerment lifts
              generations.
            </p>
          ),
        },
      ]}
    />
  );
}
