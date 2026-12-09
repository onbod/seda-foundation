import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Health",
  description:
    "Health is one of SEDA's five focus areas: supporting community health, nutrition and access to care.",
  path: "/our-work/health",
});

/**
 * Health: one of SEDA's five focus areas. This describes the area,
 * not confirmed programmes: add project details only once SEDA confirms them.
 */
export default function HealthPage() {
  return (
    <ProgrammePage
      title="Health"
      intro="Healthy people build healthy communities. SEDA's focus is on community health, nutrition and access to care."
      heroImage={{ src: "/images/focus-areas/health.jpg", position: "object-[50%_45%]" }}
      sections={[
        {
          heading: "Our focus",
          image: { src: "/images/focus-areas/social-services.jpg", alt: "A health worker caring for a mother and her baby" },
          body: (
            <>
              <p>
                Health is one of the five focus areas of the Social and Economic
                Development for Africa Foundation (SEDA), alongside its work across
                Agriculture, Education, Energy and Social Services.
              </p>
              <p>Good health underpins learning, livelihoods and every other part of a community&apos;s development.</p>
            </>
          ),
        },
        {
          heading: "Areas of attention",
          image: { src: "/images/development/water-sanitation.jpg", alt: "A child drinking from a community water tap" },
          points: ["Community health", "Nutrition", "Access to care"],
        },
        {
          heading: "Our approach",
          image: { src: "/images/development/women-empowerment.jpg", alt: "Women and children seated together at a community gathering" },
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
              institutions and communities that share its commitment to better
              health for all.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to advance community health and well-being.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
