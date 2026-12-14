import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Community Healthcare in Sierra Leone",
  description:
    "SEDA is boosting healthcare in Sierra Leone: community health, maternal and child health and disease prevention for underserved communities.",
  path: "/our-work/health",
});

/**
 * Health: one of SEDA's five focus areas. Text from SEDA's statement
 * "SEDA Boosts Healthcare Sector of Sierra Leone".
 */
export default function HealthPage() {
  return (
    <ProgrammePage
      title="Health"
      intro="SEDA boosts the healthcare sector of Sierra Leone, improving the wellbeing of communities with particular attention to vulnerable populations and underserved communities."
      heroImage={{ src: "/images/field/health-mother-baby.jpg", position: "object-[50%_40%]" }}
      sections={[
        {
          heading: "Our commitment to health",
          image: { src: "/images/field/community-gathering.jpg", alt: "Parents, carers and pupils gathered for a SEDA Foundation community meeting" },
          body: (
            <>
              <p>
                The Social and Economic Development for Africa Foundation (SEDA) is strengthening its commitment to
                improving the wellbeing of communities across Sierra Leone through its focus on healthcare
                development, with particular attention to vulnerable populations and underserved communities.
              </p>
              <p>
                Through its community-based development approach, the organisation recognises that access to quality
                and affordable healthcare is fundamental to human development, poverty reduction and the overall
                wellbeing of society.
              </p>
              <p>
                SEDA is committed to supporting efforts aimed at improving healthcare delivery, promoting public health
                awareness and strengthening community participation in addressing health-related challenges across the
                country.
              </p>
            </>
          ),
        },
        {
          heading: "The challenge",
          body: (
            <>
              <p>
                The organisation&apos;s health sector engagement is informed by the understanding that many
                communities, particularly those in remote rural areas, continue to experience difficulties accessing
                essential healthcare services. Challenges such as inadequate medical supplies, limited health
                infrastructure, insufficient public health awareness and financial constraints continue to affect
                vulnerable families.
              </p>
              <p>
                For communities across Sierra Leone, strengthening primary healthcare remains particularly important.
                Peripheral health units and community-level health services serve as the first point of contact for
                many rural families seeking medical attention.
              </p>
            </>
          ),
        },
        {
          heading: "A comprehensive approach",
          image: { src: "/images/field/school-distribution.jpg", alt: "SEDA Foundation staff handing out supplies to pupils at their school" },
          body: (
            <>
              <p>
                SEDA believes that improving healthcare requires a comprehensive approach that goes beyond the provision
                of medical services. It also involves educating communities about disease prevention, encouraging
                healthy practices, promoting maternal and child health and supporting initiatives that bring essential
                health information closer to ordinary people.
              </p>
              <p>
                The organisation also recognises the importance of preventive healthcare, noting that public awareness,
                early detection of illnesses, proper sanitation, environmental cleanliness and responsible health
                practices can significantly reduce the burden of preventable diseases.
              </p>
            </>
          ),
        },
        {
          heading: "Areas of attention",
          image: { src: "/images/field/community-address.jpg", alt: "A SEDA Foundation representative speaking to parents and pupils at a community gathering" },
          points: [
            "Maternal and child health",
            "Disease prevention and public health awareness",
            "Preventive healthcare: early detection, sanitation and environmental cleanliness",
            "Primary healthcare and community-level health services",
            "Support for women, children, young people, elderly persons and other vulnerable groups",
          ],
        },
        {
          heading: "Working in partnership",
          image: { src: "/images/field/partnership-handover.jpg", alt: "A SEDA Foundation representative handing over SEDA items to a community elder at a meeting" },
          body: (
            <>
              <p>
                As part of its broader development vision, SEDA seeks to work with community leaders, healthcare
                professionals, local authorities, civil society organisations and relevant government institutions to
                identify health priorities and promote sustainable interventions that respond to the needs of local
                populations.
              </p>
              <p>
                Particular attention is given to women, children, young people, elderly persons and other vulnerable
                groups who may face additional barriers in accessing healthcare.
              </p>
              <p>
                SEDA&apos;s development philosophy therefore places importance on community involvement and partnerships
                that can help strengthen local healthcare systems and improve access to essential health information and
                services. The organisation believes that meaningful progress in the health sector requires sustained
                collaboration between government, development partners, healthcare institutions and grassroots
                organisations.
              </p>
            </>
          ),
        },
        {
          heading: "Healthy communities, stronger futures",
          body: (
            <>
              <p>
                Speaking on the organisation&apos;s commitment to community wellbeing, the Country Director underscored
                the importance of making healthcare a central component of sustainable development. He emphasised that
                healthy communities are better positioned to pursue education, engage in productive economic activities
                and contribute to national development. He further highlighted the need for collective responsibility
                in addressing healthcare challenges, particularly those affecting disadvantaged communities.
              </p>
              <p>
                SEDA&apos;s commitment to healthcare development also complements Sierra Leone&apos;s broader human
                capital development priorities, which recognise health as an essential foundation for national
                productivity and economic transformation.
              </p>
            </>
          ),
        },
        {
          heading: "A healthier Sierra Leone",
          body: (
            <>
              <p>
                By promoting community participation, health awareness and support for vulnerable populations, SEDA
                seeks to contribute to a healthier society in which access to essential healthcare is not determined by
                geographical location or economic circumstances.
              </p>
              <p>
                Ultimately, the organisation&apos;s nationwide development vision is centred on improving lives,
                strengthening communities and creating sustainable opportunities for all.
              </p>
              <p>
                For SEDA, investing in healthcare is an investment in human dignity, stronger families, productive
                communities and a healthier Sierra Leone.
              </p>
            </>
          ),
        },
      ]}
      video={{
        src: "/videos/health-in-action.mp4",
        poster: "/videos/health-in-action-poster.jpg",
        heading: "Health in action",
        description: "A look at the SEDA Foundation's work in health.",
        label: "Video about the SEDA Foundation's work in health",
      }}
      cta={{
        title: "Partner with us",
        description: "Work with SEDA to strengthen healthcare and community wellbeing across Sierra Leone.",
        linkText: "Partner With Us",
        linkHref: "/get-involved",
      }}
    />
  );
}
