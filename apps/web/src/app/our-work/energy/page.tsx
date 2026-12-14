import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Renewable Energy and Solar Power in Sierra Leone",
  description:
    "SEDA promotes affordable, reliable renewable energy in Sierra Leone: solar power, rural electrification and clean energy for communities.",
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
          image: { src: "/images/field/site-assessment.jpg", alt: "SEDA Foundation staff walking a community site together" },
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
          image: { src: "/images/field/team-group.jpg", alt: "The SEDA Foundation team and local partners standing together" },
          points: ["Renewable energy", "Community energy access"],
        },
        {
          heading: "Our approach",
          image: { src: "/images/field/team-outreach.jpg", alt: "SEDA Foundation team members talking with teachers during a school visit" },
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
          image: { src: "/images/field/elder-greeting.jpg", alt: "A community elder greeting SEDA Foundation staff at a meeting" },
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
