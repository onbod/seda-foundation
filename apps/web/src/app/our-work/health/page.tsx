import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import { ProgrammePage } from "@/components/programme-page";
import { Accordion } from "@/components/ui/accordion";

export const metadata: Metadata = pageMetadata({
  title: "Health & Well-being",
  description:
    "DBC's community health programme brings medical care, health education and essential medicines directly to underserved communities in Sierra Leone.",
  path: "/our-work/health",
});

const IMPACT_STATS = [
  { value: "4", label: "Communities reached" },
  { value: "500+", label: "People received medical care" },
  { value: "35", label: "Healthcare professionals & volunteers" },
  { value: "Hundreds", label: "Medicines & medical supplies distributed" },
];

export default function HealthPage() {
  return (
    <ProgrammePage
      title="Health & Well-being"
      intro="Community health is a natural extension of our mission: healthier children learn better, and healthier families build stronger communities."
      sections={[
        {
          heading: "Why we expanded into community health",
          image: { src: "/images/Health101.jpg", alt: "Community health outreach" },
          body: (
            <>
              <p>
                In December 2025, Dream Big for Children made an important decision
                to expand its work by building partnerships in the health sector.
                This decision was not based on a strategic plan alone; it was
                inspired by the real experiences and needs of the people we serve.
              </p>
              <p>
                During our regular community visits and outreach activities, we
                spent time listening to women, parents, caregivers, older persons,
                and community leaders. Again and again, we heard the same concern:
                access to healthcare was becoming one of the greatest challenges
                facing families living in underserved communities.
              </p>
              <p>
                Many mothers shared painful stories about their children becoming
                sick and not receiving medical attention on time because they
                simply could not afford the cost of treatment. Some explained that
                even when medicine was available, they did not have enough money to
                buy it. Whenever possible, we used our limited resources to provide
                financial support so that parents could purchase medicine for their
                children. Although this brought temporary relief to some families,
                we soon realised that giving money alone was not enough to solve
                the problem.
              </p>
            </>
          ),
        },
        {
          heading: "The distance to care",
          image: { src: "/images/Health104.jpg", alt: "Families travelling to reach healthcare" },
          body: (
            <>
              <p>
                As we continued speaking with community members, another serious
                challenge became clear. Many villages are located far from the
                nearest health facility. Some families are forced to travel 10 to
                15 miles before reaching a hospital or clinic. For pregnant women,
                young children, older persons, and people living with disabilities,
                this journey is not only difficult but also dangerous. During the
                rainy season, poor road conditions make travelling even more
                challenging, and many people choose to remain at home even when
                they urgently need medical care.
              </p>
              <p>
                We also met parents who delayed seeking treatment because they
                feared they would not be able to pay for consultations, medicines,
                or transportation. In many cases, illnesses that could have been
                treated early became more serious because families had no choice
                but to wait. Listening to these experiences reminded us that
                healthcare should not depend on where someone lives or how much
                money they have.
              </p>
              <p>
                These conversations changed the way we looked at our work. While we
                had always focused on education, child protection, agriculture,
                and community development, we recognised that children cannot learn
                well when they are sick, and families cannot build better lives
                without access to basic healthcare. Health and education go hand
                in hand, and supporting one without the other leaves many needs
                unmet.
              </p>
            </>
          ),
        },
        {
          heading: "Our approach",
          image: { src: "/images/Health102.jpg", alt: "Healthcare professional with community members" },
          body: (
            <>
              <p>
                For this reason, Dream Big for Children decided to establish
                partnerships with healthcare providers and medical professionals
                who share our commitment to serving vulnerable communities. Our
                goal is to bring healthcare services closer to the people,
                especially those living in remote areas where access to medical
                care is limited.
              </p>
              <p>
                Through these partnerships, we aim to organise community medical
                outreaches, provide health education, distribute essential
                medicines, support disease prevention, and connect patients with
                appropriate healthcare services when further treatment is needed.
              </p>
              <p>
                This new direction reflects our belief that lasting community
                development begins by listening to people, understanding their
                challenges, and responding with practical solutions. Community
                health is not simply a new programme. It is a natural extension of
                our mission to improve lives, protect children, and create
                opportunities for every family to live healthier, safer, and more
                hopeful lives.
              </p>
            </>
          ),
        },
        {
          heading: "Why this matters",
          image: { src: "/images/Health105.jpg", alt: "Children receiving care" },
          body: (
            <>
              <p>
                Through our work with children, parents, and families in different
                villages, we have seen firsthand how limited access to healthcare
                affects people's lives. Many families struggle to get basic medical
                treatment because health facilities are too far away or because
                they cannot afford the cost of consultations, medicines, and
                transportation. As a result, illnesses that could have been treated
                early often become more serious, placing additional pressure on
                families who are already living in difficult circumstances.
              </p>
              <p>
                We have also witnessed how poor health affects children's education
                and family livelihoods. When a child is sick, they are unable to
                attend school regularly. Parents often have to stop working to care
                for their children or spend their limited income on medical
                expenses instead of food, education, or other basic needs. These
                challenges make it even more difficult for families to improve
                their lives and build a better future.
              </p>
              <p>
                By providing medical support through our community outreach
                programmes, we aim to reduce these challenges and help families
                access the healthcare they need. Healthier children are better able
                to learn, healthier parents are better able to provide for their
                families, and healthier communities are stronger and more
                resilient.
              </p>
              <p>
                In many of the communities we serve, including Kapakoya, limited
                access to healthcare, poverty, and low levels of health education
                continue to contribute to poor health outcomes. These challenges
                affect children, women, older persons, and people living with
                disabilities the most.
              </p>
            </>
          ),
        },
        {
          heading: "What we focus on",
          image: { src: "/images/Health103.jpg", alt: "Community members at a health outreach event" },
          body: (
            <>
              <p>Our programme focuses on:</p>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  Providing free medical consultations, health check-ups, and
                  treatment for common illnesses.
                </li>
                <li>
                  Offering maternal and child healthcare services to help reduce
                  preventable illnesses and deaths among mothers and children.
                </li>
                <li>
                  Distributing essential medicines and basic medical supplies to
                  people who cannot afford them.
                </li>
                <li>
                  Providing health education on disease prevention, personal
                  hygiene, nutrition, sanitation, and healthy living.
                </li>
                <li>
                  Offering safe male circumcision services for eligible children,
                  performed by qualified medical professionals.
                </li>
                <li>
                  Referring patients with serious medical conditions to
                  appropriate health facilities for further treatment.
                </li>
              </ul>
              <p className="mt-6">
                By bringing doctors, nurses, and healthcare volunteers directly
                into underserved communities, we help reduce the financial and
                transportation barriers that prevent many families from accessing
                healthcare. Our goal is to ensure that children, parents, and older
                people receive quality medical care close to home, allowing them
                to live healthier lives and build stronger communities.
              </p>
            </>
          ),
        },
        {
          heading: "Our impact so far",
          wide: true,
          body: (
            <>
              <p>
                Although our community health programme is still in its early
                stages, it has already made a meaningful difference in the lives of
                many families. Through the dedication of our volunteers, the
                commitment of our healthcare partners, and the generosity of our
                supporters, we have been able to bring essential healthcare
                services closer to people who need them most.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {IMPACT_STATS.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-lg border border-stone-200 bg-dbc-earth-50 p-5"
                  >
                    <p className="font-serif text-3xl font-bold text-dbc-green-800">
                      {s.value}
                    </p>
                    <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-600">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-6">
                These numbers represent far more than statistics. They represent
                children who received treatment, mothers who found support, older
                people who received medical attention, and families who returned
                home with renewed hope. Every outreach strengthens our commitment
                to serving communities with compassion, dignity, and respect.
              </p>
            </>
          ),
        },
        {
          heading: "How you can help",
          hideAccent: true,
          center: true,
          body: (
            <>
              <p>
                Dream Big for Children believes that lasting change happens when
                people come together to serve others. While our organisation is
                committed to improving access to healthcare, proper nutrition, and
                child well-being, we cannot do this work alone.
              </p>
              <p>
                The continued success of our community health programme depends on
                volunteers, donors, partners, and supporters who share our vision
                of healthier communities where every child has the opportunity to
                grow, learn, and reach their full potential.
              </p>
              <div className="mt-8">
                <Accordion
                  items={[
                    {
                      title: "Become a volunteer",
                      body: (
                        <p>
                          We welcome doctors, nurses, pharmacists, laboratory
                          technicians, community health workers, students,
                          community organisers, and individuals who are passionate
                          about serving others. Your knowledge, skills, and time
                          can make a real difference in the lives of vulnerable
                          families.
                        </p>
                      ),
                    },
                    {
                      title: "Make a donation",
                      body: (
                        <>
                          <p>
                            Your financial support helps us purchase essential
                            medicines, medical supplies, hygiene kits, medical
                            equipment, and other resources needed to organise
                            community health outreaches. Every contribution,
                            regardless of its size, helps us reach more people with
                            life-changing healthcare services.
                          </p>
                          <Link
                            href="/donate"
                            className="mt-3 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 hover:border-dbc-green-950"
                          >
                            Donate now
                          </Link>
                        </>
                      ),
                    },
                    {
                      title: "Become a partner",
                      body: (
                        <p>
                          We welcome partnerships with hospitals, clinics,
                          pharmacies, businesses, non-governmental organisations,
                          faith-based organisations, and development partners who
                          are committed to improving community health. By working
                          together, we can extend our reach and create a greater
                          impact.
                        </p>
                      ),
                    },
                    {
                      title: "Help tell our story",
                      body: (
                        <p>
                          Not everyone can volunteer as a healthcare professional,
                          but everyone has something valuable to contribute. If you
                          have experience in photography, videography, journalism,
                          graphic design, or social media, you can help document
                          our work and share the stories of the communities we
                          serve.
                        </p>
                      ),
                    },
                  ]}
                />
              </div>
              <p className="mt-6">
                Together, we can continue bringing healthcare closer to families,
                strengthening communities, and creating opportunities for children
                to grow up healthy, safe, and full of hope.
              </p>
              <p className="mt-4">
                For more information, to volunteer, or to donate, reach out to us
                at{" "}
                <a
                  href="mailto:dreambigforchildren@gmail.com"
                  className="font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                >
                  dreambigforchildren@gmail.com
                </a>
                .
              </p>
            </>
          ),
        },
      ]}
      cta={{
        title: "Help us do more",
        description: "Your support helps us reach more children and families across Bo District.",
        linkText: "Donation",
        linkHref: "/donate",
      }}
    />
  );
}
