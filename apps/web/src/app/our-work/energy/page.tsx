import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Energy",
  description:
    "Energy is one of SEDA's five focus areas: advancing renewable energy and community energy access.",
  path: "/our-work/energy",
});

/**
 * Energy: one of SEDA's five stated focus areas. This describes the area,
 * not confirmed programmes: add project details only once SEDA confirms them.
 */
export default function EnergyPage() {
  return (
    <ProgrammePage
      title="Energy"
      intro="Reliable, affordable energy supports livelihoods, learning and services. SEDA's focus is on renewable energy and community energy access."
      sections={[
        {
          heading: "Our focus",
          image: { src: "/images/focus-areas/energy.jpg", alt: "Solar panels installed beside homes in a village" },
          body: (
            <>
              <p>
                Energy is one of the five focus areas of the Social and Economic
                Development for Africa Foundation (SEDA), alongside its work across
                Agriculture, Education, Energy, Health and Social Services.
              </p>
              <p>Access to energy enables enterprise, education and essential services, and renewable sources can provide it sustainably.</p>
            </>
          ),
        },
        {
          heading: "Areas of attention",
          image: { src: "/images/development/infrastructure.jpg", alt: "Aerial view of buildings with rooftop and ground solar panels" },
          points: ["Renewable energy", "Community energy access"],
        },
        {
          heading: "Our approach",
          image: { src: "/images/development/environment.jpg", alt: "A solar array in open countryside" },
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
              development in energy.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to advance energy and inclusive development.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
