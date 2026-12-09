import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Social Services",
  description:
    "Social Services is one of SEDA's five focus areas: community participation, social support and inclusion in local development.",
  path: "/our-work/social-services",
});

/**
 * Social Services: one of SEDA's five stated focus areas. This describes the area,
 * not confirmed programmes: add project details only once SEDA confirms them.
 */
export default function SocialServicesPage() {
  return (
    <ProgrammePage
      title="Social Services"
      intro="Strong, inclusive communities are the basis of lasting development. SEDA's focus is on community participation, social support and inclusion in local development."
      heroImage={{ src: "/images/focus-areas/social-services.jpg", position: "object-[50%_50%]" }}
      sections={[
        {
          heading: "Our focus",
          image: { src: "/images/development/women-empowerment.jpg", alt: "Women and children seated together at a community gathering" },
          body: (
            <>
              <p>
                Social Services is one of the five focus areas of the Social and Economic
                Development for Africa Foundation (SEDA), alongside its work across
                Agriculture, Education, Energy, Health and Social Services.
              </p>
              <p>When everyone in a community can take part in and benefit from development, progress is fairer and more likely to last.</p>
            </>
          ),
        },
        {
          heading: "Areas of attention",
          image: { src: "/images/development/water-sanitation.jpg", alt: "A child drinking from a community water tap" },
          points: ["Community participation", "Social support", "Inclusion and local development"],
        },
        {
          heading: "Our approach",
          image: { src: "/images/focus-areas/health.jpg", alt: "Mothers and young children waiting at a health clinic" },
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
          image: { src: "/images/partnerships/workshop.jpg", alt: "A community gathering at a solar installation" },
          body: (
            <p>
              SEDA welcomes partnership and collaboration with organisations,
              institutions and communities that share its commitment to inclusive
              development in social services.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to advance social services and inclusive development.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
