import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Education",
  description:
    "Education is one of SEDA's five focus areas: supporting learners, teachers and skills development.",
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
          image: { src: "/images/focus-areas/education.jpg", alt: "A teacher helping learners with their work in a classroom" },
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
          image: { src: "/images/development/youth-training.jpg", alt: "Students working at desks in a classroom" },
          points: ["Learners and teachers", "Skills development", "Educational settings"],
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
          image: { src: "/images/focus-areas/education-learners.jpg", alt: "Schoolchildren in uniform running across a schoolyard" },
          body: (
            <p>
              SEDA welcomes partnership and collaboration with organisations,
              institutions and communities that share its commitment to inclusive
              development in education.
            </p>
          ),
        },
      ]}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to advance education and inclusive development.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
