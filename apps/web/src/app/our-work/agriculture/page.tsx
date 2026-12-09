import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Agriculture",
  description:
    "Agriculture is one of SEDA's five focus areas: strengthening agricultural livelihoods, food production and rural enterprise.",
  path: "/our-work/agriculture",
});

/**
 * Agriculture: one of SEDA's five stated focus areas. This describes the area,
 * not confirmed programmes: add project details only once SEDA confirms them.
 */
export default function AgriculturePage() {
  return (
    <ProgrammePage
      title="Agriculture"
      intro="Agriculture is central to livelihoods across Sierra Leone. SEDA's focus is on strengthening agricultural livelihoods, food production and rural enterprise."
      heroImage={{ src: "/images/focus-areas/agriculture.jpg", position: "object-[50%_55%]" }}
      sections={[
        {
          heading: "Our focus",
          image: { src: "/images/development/entrepreneurship.jpg", alt: "A trader at her market stall" },
          body: (
            <>
              <p>
                Agriculture is one of the five focus areas of the Social and Economic
                Development for Africa Foundation (SEDA), alongside its work across
                Agriculture, Education, Energy, Health and Social Services.
              </p>
              <p>Secure agricultural livelihoods underpin food security, household income and wider economic development in rural communities.</p>
            </>
          ),
        },
        {
          heading: "Areas of attention",
          image: { src: "/images/development/environment.jpg", alt: "A solar array in open countryside" },
          points: ["Agricultural livelihoods", "Food production", "Rural enterprise"],
        },
        {
          heading: "Our approach",
          image: { src: "/images/partnerships/workshop.jpg", alt: "A community gathering at a solar installation" },
          body: (
            <>
              <p>
                In line with our mission, SEDA designs and delivers programmes that
                strengthen livelihoods, build institutional and community capacity,
                and promote inclusive social and economic development.
              </p>
              <p>
                Details of specific programmes in this focus area will be published
                here as they are confirmed.
              </p>
            </>
          ),
        },
        {
          heading: "Working together",
          image: { src: "/images/partnerships/stakeholder-meeting.jpg", alt: "Community members meeting with facilitators under the trees" },
          body: (
            <p>
              SEDA welcomes partnership and collaboration with organisations,
              institutions and communities that share its commitment to inclusive
              development in agriculture.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to advance agriculture and inclusive development.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
