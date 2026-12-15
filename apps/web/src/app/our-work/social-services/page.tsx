import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Social Services and Community Development in Sierra Leone",
  description:
    "SEDA empowers women, young people and vulnerable groups in Sierra Leone through social protection, community support and youth development.",
  path: "/our-work/social-services",
});

/**
 * Social Services: one of SEDA's five stated focus areas. This describes the area,
 * not confirmed programmes: add project details only once SEDA confirms them.
 */
export default function SocialServicesPage() {
  return (
    <ProgrammePage
      title="Social Services and Community Development"
      intro="Advancing inclusive and community-led development by empowering vulnerable and disadvantaged populations, promoting social protection, strengthening community support systems and facilitating equal opportunities, social inclusion and active participation in development processes."
      heroImage={{ src: "/images/field/community-gathering.jpg", position: "object-[50%_40%]" }}
      sections={[
        {
          heading: "Our focus",
          image: { src: "/images/field/community-meeting-banner.jpg", alt: "A SEDA Foundation representative addressing a community meeting in front of the SEDA banner" },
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
          image: { src: "/images/field/community-address.jpg", alt: "A SEDA Foundation representative speaking to parents and pupils at a community gathering" },
          points: [
            "Support and empowerment of vulnerable and disadvantaged communities",
            "Women, children and youth development",
            "Social protection and community-based support programmes",
            "Gender equality, human rights and social inclusion",
            "Community mobilisation, participation and empowerment",
            "Advocacy for equal opportunities and access to essential social services",
          ],
        },
        {
          heading: "Our approach",
          image: { src: "/images/field/planning-meeting.jpg", alt: "SEDA Foundation staff and community members planning together around a table" },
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
          image: { src: "/images/hero/seda-presentation.jpg", alt: "SEDA Foundation staff presenting branded shirts and caps to a community elder" },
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
