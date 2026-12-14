import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Education and Skills Development in Sierra Leone",
  description:
    "SEDA supports learners, teachers and skills development in Sierra Leone, from school visits and educational support to vocational training.",
  path: "/our-work/education",
});

/**
 * Education: one of SEDA's five stated focus areas. This describes the area,
 * not confirmed programmes: add project details only once SEDA confirms them.
 */
export default function EducationPage() {
  return (
    <ProgrammePage
      title="Education"
      intro="Education builds the knowledge and skills communities need for their own development. SEDA's focus is on learners, teachers and skills development."
      sections={[
        {
          heading: "Our focus",
          image: { src: "/images/field/pupils-seda-banner.jpg", alt: "Pupils holding SEDA signs with SEDA Foundation staff in front of the SEDA banner at their school" },
          body: (
            <>
              <p>
                Education is one of the five focus areas of the Social and Economic
                Development for Africa Foundation (SEDA), alongside its work across
                Agriculture, Education, Energy, Health and Social Services.
              </p>
              <p>Education and skills strengthen individuals and institutions alike, and are a foundation for sustainable social and economic development.</p>
            </>
          ),
        },
        {
          heading: "Areas of attention",
          image: { src: "/images/field/school-visit-pupils.jpg", alt: "SEDA Foundation staff walking among pupils outside their school" },
          points: ["Learners and teachers", "Skills development", "Educational settings"],
        },
        {
          heading: "Our approach",
          image: { src: "/images/field/school-distribution.jpg", alt: "SEDA Foundation staff handing out supplies to pupils at their school" },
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
          image: { src: "/images/field/pupils-with-staff.jpg", alt: "Pupils in green uniforms gathered with a SEDA Foundation visitor outside their school" },
          body: (
            <p>
              SEDA welcomes partnership and collaboration with organisations,
              institutions and communities that share its commitment to inclusive
              development in education.
            </p>
          ),
        },
      ]}
      video={{
        src: "/videos/education-school-visit.mp4",
        poster: "/videos/education-school-visit-poster.jpg",
        heading: "Education in action",
        description: "A look at the SEDA Foundation's work in education.",
        label: "Video about the SEDA Foundation's work in education",
      }}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to advance education and inclusive development.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
