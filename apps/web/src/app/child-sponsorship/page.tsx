import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Image from "next/image";
import { ImageFrame } from "@/components/ui/image-frame";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { donateHref } from "@/lib/donation-types";

export const metadata: Metadata = pageMetadata({
  title: "Child Sponsorship",
  description:
    "Invest in a child's future through Dream Big for Children's family-centred, community-based child sponsorship programme.",
  path: "/child-sponsorship",
});

const steps: {
  title: string;
  body: string[];
  extra?: "sponsor-routes" | "support-options";
}[] = [
  {
    title: "Community and Child Assessment",
    body: [
      "Our sponsorship process begins with understanding the needs of children and families in the communities where we work. DBC conducts community assessments to identify vulnerable children, understand their family circumstances, and determine the challenges affecting their education, health, protection, and general well-being.",
      "These assessments help us establish priorities and identify the most appropriate forms of support for each child and family. They also allow us to understand the wider needs of the community and identify opportunities for longer-term support.",
    ],
  },
  {
    title: "Becoming a Sponsor",
    body: [
      "Individuals, families, and organizations interested in supporting children through DBC are invited to contact our organization to begin the registration process. We welcome sponsors from within Sierra Leone and from other countries.",
    ],
    extra: "sponsor-routes",
  },
  {
    title: "Choosing How You Want to Support",
    body: [
      "We understand that every sponsor has different interests, resources, and ways they would like to contribute. DBC therefore provides different sponsorship opportunities to accommodate these preferences while responding to the needs identified through our assessments. Depending on the programme arrangements, you may choose to:",
    ],
    extra: "support-options",
  },
  {
    title: "Sponsorship Requirements and Agreement",
    body: [
      "Before a sponsorship begins, DBC takes prospective sponsors through the necessary requirements and documentation. This helps ensure that both the sponsor and the organization clearly understand their respective responsibilities.",
      "Sponsors will be asked to complete the appropriate forms, indicating the child or area they wish to support, the type of assistance they intend to provide, and the proposed sponsorship period.",
      "Sponsorship arrangements are finalized following the necessary assessments, verification, and approval procedures. All arrangements are guided by DBC's commitment to transparency, accountability, and the protection of children's rights and best interests.",
    ],
  },
  {
    title: "Building a Meaningful Connection",
    body: [
      "We believe that sponsorship can be more meaningful when children feel encouraged, valued, and supported.",
      "Depending on the agreed arrangements, sponsors may receive updates about the child's education, development, and general progress. Opportunities for communication and interaction may also be facilitated through DBC in accordance with our child safeguarding procedures.",
      "We also recognize that some sponsors may wish to spend time with the children they support, particularly during special occasions such as Christmas and other school holidays. Where appropriate, DBC can help arrange approved visits and activities that allow children and sponsors to interact and build positive relationships.",
      "Any such arrangements must be discussed and approved in advance by DBC, with the necessary parental or guardian consent and safeguarding measures in place. The safety, dignity, and best interests of every child will always come first.",
    ],
  },
  {
    title: "Monitoring, Communication and Follow-Up",
    body: [
      "Our responsibility does not end when a sponsorship begins. DBC continues to work with sponsored children, their families, and relevant community members to monitor progress and understand how the support is making a difference.",
      "We maintain communication with sponsors and provide appropriate updates on the progress of the children and the activities supported through the programme. We also review sponsorship arrangements as needs change, ensuring that the assistance provided remains relevant and beneficial.",
      "Through regular follow-up and engagement, we aim to build trust with sponsors while ensuring that children and families receive meaningful and responsible support.",
    ],
  },
];

const sponsorRoutes = [
  {
    icon: "/icons/intl.sponspor.png",
    title: "International sponsors",
    body: "Contact DBC to request our official Child Sponsorship Application Form. Our team will provide the necessary information, explain the requirements, and guide you through the registration process.",
  },
  {
    icon: "/icons/local.sponsor.png",
    title: "Sponsors within Sierra Leone",
    body: "Visit our office or contact our team to arrange a meeting. Where necessary, our representatives can visit your home, workplace, or organization to introduce the programme, provide the application form, and explain how you can participate.",
  },
];

const supportOptions = [
  {
    icon: "/icons/individual-support.png",
    title: "Sponsor an Individual Child",
    href: donateHref("SPONSOR_CHILD"),
    body: "Provide support towards a child's education, school materials, healthcare, nutrition, protection, and other essential developmental needs.",
  },
  {
    icon: "/icons/family-support.png",
    title: "Support a Family",
    href: donateHref("SUPPORT_FAMILY"),
    body: "Contribute towards improving the living conditions and well-being of a child's family through family support, livelihood opportunities, skills development, and other empowerment initiatives.",
  },
  {
    icon: "/icons/programme-support.png",
    title: "Support a Specific Need or Programme",
    href: donateHref("SPECIFIC_NEED"),
    body: "Contribute towards a particular area of need, such as school fees, learning materials, healthcare, educational activities, or other approved child-focused programmes.",
  },
];

const supportAreas = [
  { icon: "/icons/Education.png", title: "Education", href: donateHref("SPECIFIC_NEED", "EDUCATION"), body: "School fees, uniforms, books, and learning materials." },
  { icon: "/icons/Health-Nutrition.png", title: "Health and Nutrition", href: donateHref("SPECIFIC_NEED", "HEALTH_NUTRITION"), body: "Access to healthcare and proper nutrition." },
  { icon: "/icons/child-protection.png", title: "Child Protection", href: donateHref("SPECIFIC_NEED", "CHILD_PROTECTION"), body: "Promoting children's safety, rights, and well-being." },
  { icon: "/icons/family-empowerment.png", title: "Family Empowerment", href: donateHref("SPECIFIC_NEED", "FAMILY_EMPOWERMENT"), body: "Helping parents and caregivers strengthen their families." },
  { icon: "/icons/youth-icon.png", title: "Youth Development", href: donateHref("SPECIFIC_NEED", "YOUTH_DEVELOPMENT"), body: "Creating opportunities for young people to develop skills and confidence." },
  { icon: "/icons/community-development.png", title: "Community Development", href: donateHref("SPECIFIC_NEED", "COMMUNITY_DEVELOPMENT"), body: "Supporting initiatives that improve children's living conditions." },
];

const faqs: { q: string; a: string[] }[] = [
  {
    q: "How are children selected for sponsorship?",
    a: [
      "At Dream Big for Children Organization (DBC), children are identified through community assessments in collaboration with parents, guardians, and community leaders. We consider each child's family situation, educational needs, and general well-being before selecting them for sponsorship. Parents or guardians must also give their consent before a child is enrolled.",
    ],
  },
  {
    q: "What does my sponsorship mean to a child?",
    a: [
      "Your sponsorship helps a child access education, healthcare, and other essential support. Beyond financial assistance, it gives children encouragement and hope for a better future. Through letters, photographs, and progress updates, sponsors can follow the child's journey and celebrate their achievements.",
    ],
  },
  {
    q: "Are there better ways to support children in need?",
    a: [
      "At DBC, we believe the best way to support children is to work with their families and communities. We do not want people to depend on assistance forever. Instead, we support families to develop the skills, resources, and opportunities they need to improve their lives and provide a better future for their children.",
    ],
  },
  {
    q: "How does DBC ensure respect and equality in child sponsorship?",
    a: [
      "We treat every child and family with dignity and respect. We do not see sponsorship as an act of charity, but as a way of working together to create opportunities. We listen to families, involve communities in decisions, and respect their ideas and contributions. Our aim is to help children succeed while giving families and communities the support they need to build a better future.",
    ],
  },
  {
    q: "How do sponsors receive updates and reports?",
    a: [
      "At Dream Big for Children Organization (DBC), we keep sponsors informed about the progress of the children they support. Sponsors receive regular updates and reports on children's education, well-being, activities, and the impact of their support.",
      "Reports may include photographs, progress updates, and information about the child's achievements and ongoing needs. These updates help sponsors understand how their contributions are making a difference.",
      "We share reports through email and other agreed communication channels.",
    ],
  },
];

function IconCard({
  icon,
  title,
  body,
  href,
}: {
  /** Path to an icon image in /public. */
  icon: string;
  title: string;
  body: string;
  /** Optional "Give now" link to the Donate page. */
  href?: string;
}) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-dbc-green-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={icon}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="h-10 w-10 object-contain"
        />
      </div>
      <h4 className="mt-4 font-serif text-lg font-semibold text-dbc-green-950">{title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{body}</p>
      {href && (
        <Link
          href={href}
          className="group mt-auto inline-flex items-center gap-1.5 self-start pt-5 text-sm font-semibold text-dbc-green-700 transition-colors hover:text-dbc-green-950"
          aria-label={`Give now: ${title}`}
        >
          Give now
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export default function ChildSponsorshipPage() {
  return (
    <>
      <PageHero
        title="Child Sponsorship"
        description="Together, we empower children, strengthen families, and build brighter futures for communities, breaking the cycle of poverty for generations to come."
        image={{ src: "/images/hero/africa-landscape.jpg", position: "object-[50%_30%]" }}
      />

      {/* ─── What is child sponsorship ─────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <ImageFrame
            src="/images/about/community-development.jpg"
            alt="Children washing their hands at a row of water taps"
            className="shadow-lg"
          />
          <div>
            <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
              What Is Child Sponsorship?
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-600">
              <p>
                At Dream Big for Children Organization (DBC), we view child sponsorship as a
                long-term investment in children&apos;s well-being, development, and future
                opportunities. We believe every child deserves the opportunity to grow up in a
                safe, supportive, and empowering environment where they can learn, develop their
                potential, and achieve their dreams.
              </p>
              <p>
                Our Child Sponsorship Programme adopts a holistic, family-centred, and
                community-based approach to addressing the challenges that affect children&apos;s
                growth and development. Through this approach, we work to improve children&apos;s
                access to education, healthcare, nutrition, protection, and other essential
                services while addressing the wider social and economic barriers that affect
                their well-being.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-3xl space-y-4 px-4 text-base leading-relaxed text-stone-600 sm:px-6">
          <p>
            We recognize that a child&apos;s future is closely connected to the stability of their
            family and the strength of their community. Therefore, our work extends beyond
            individual child support to include empowering parents and caregivers, strengthening
            family livelihoods, promoting youth development, and supporting community-led
            initiatives that create sustainable opportunities.
          </p>
          <p>
            Through meaningful collaboration with sponsors, families, local leaders, and community
            stakeholders, DBC seeks to build an environment where children are supported, families
            are empowered, and communities are equipped to contribute to lasting positive change.
          </p>
          <blockquote className="border-l-4 border-dbc-gold-500 pl-5 font-serif text-xl font-bold leading-snug text-dbc-green-900">
            For us, child sponsorship is not simply about meeting a child&apos;s immediate needs; it
            is about creating pathways to opportunity, building resilience, and addressing the root
            causes of poverty so that children and future generations can thrive.
          </blockquote>
        </div>
      </section>

      {/* ─── How it works + process ────────────────────────────────── */}
      <section className="bg-dbc-earth-50 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
              How Does Child Sponsorship Work?
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-600">
              <p>
                At Dream Big for Children Organization (DBC), we believe every child deserves the
                opportunity to grow up in a supportive environment, receive a good education, and
                build a better future. Our Child Sponsorship Programme brings together individuals,
                families, and organizations who want to make a meaningful difference in the lives
                of children.
              </p>
              <p>
                Through this programme, sponsors can support an individual child, a family, or
                specific needs that affect children&apos;s well-being and development. Our work also
                recognizes that children cannot thrive in isolation. They need supportive families
                and communities that can provide opportunities for their growth and development.
              </p>
              <p>
                For this reason, DBC takes a family-centred and community-based approach to child
                sponsorship. We begin by understanding the needs of children and their communities,
                then work with sponsors to identify appropriate ways of providing support. Every
                sponsorship is guided by an assessment process to ensure that assistance reaches
                those who need it and responds to their actual circumstances.
              </p>
            </div>
          </div>

          <h3 className="mt-20 text-center font-serif text-2xl font-bold text-dbc-green-950 sm:text-3xl">
            How Our Child Sponsorship Process Works
          </h3>

          <ol className="mt-12 space-y-6">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:gap-8">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-dbc-green-700 font-serif text-xl font-bold text-white"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-serif text-xl font-semibold text-dbc-green-950 sm:text-2xl">
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.title}
                    </h4>
                    <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-600">
                      {step.body.map((p) => (
                        <p key={p.slice(0, 40)}>{p}</p>
                      ))}
                    </div>

                    {step.extra === "sponsor-routes" && (
                      <>
                        <div className="mt-6 grid gap-4 lg:grid-cols-2">
                          {sponsorRoutes.map((r) => (
                            <IconCard key={r.title} {...r} />
                          ))}
                        </div>
                        <p className="mt-6 text-base leading-relaxed text-stone-600">
                          All prospective sponsors are required to complete the relevant
                          registration forms and provide the information needed for the
                          sponsorship assessment and approval process.
                        </p>
                      </>
                    )}

                    {step.extra === "support-options" && (
                      <>
                        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
                          {supportOptions.map((o) => (
                            <IconCard key={o.title} {...o} />
                          ))}
                        </div>
                        <p className="mt-6 text-base leading-relaxed text-stone-600">
                          During registration, sponsors can indicate their preferred area of
                          support, the level of commitment they wish to make, and the duration of
                          their sponsorship.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── What makes DBC unique ─────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="lg:order-2">
            <ImageFrame
              src="/images/development/youth-training.jpg"
              alt="Students working at desks in a classroom"
              className="shadow-lg"
            />
          </div>
          <div className="lg:order-1">
            <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
              What Makes DBC&apos;s Approach Unique?
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-600">
              <p>
                At Dream Big for Children Organization (DBC), we believe that every child deserves
                the opportunity to grow, learn, and have a brighter future. Our experience has
                taught us that supporting a child also means supporting their family and the
                community around them.
              </p>
              <p>
                That is why we work with children, parents, young people, and community members to
                address the challenges affecting children&apos;s lives. We focus on education, child
                protection, family empowerment, youth development, and community support.
              </p>
              <p>
                We do not just want to help children today; we want to create opportunities that
                will make a lasting difference in their lives and future generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── What it means to be a sponsor ─────────────────────────── */}
      <section className="bg-dbc-earth-50 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
              What Does It Mean to Be a DBC Child Sponsor?
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-600">
              <p>
                Being a child sponsor means becoming part of a child&apos;s journey towards a better
                future. Your support helps provide opportunities for children to learn, grow, and
                reach their potential.
              </p>
              <p>
                Through our sponsorship programme, you can support an individual child, a family,
                or specific needs within a community. Depending on the needs identified, your
                contribution may help with:
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {supportAreas.map((a) => (
              <IconCard key={a.title} {...a} />
            ))}
          </div>

          <p className="mx-auto mt-12 max-w-2xl text-center font-serif text-xl font-bold text-dbc-green-900">
            Every contribution matters. Together, we can give children hope, support families, and
            build stronger communities.
          </p>
        </div>
      </section>

      {/* ─── FAQ ───────────────────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
            Frequently Asked Questions
          </h2>
          <div className="mt-12 divide-y divide-stone-200 border-y border-stone-200">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-serif text-lg font-semibold text-dbc-green-950 marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-dbc-green-700 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-4 space-y-3 text-base leading-relaxed text-stone-600">
                  {f.a.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Become a sponsor CTA ──────────────────────────────────── */}
      <section className="bg-white pb-20 sm:pb-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-dbc-green-950 px-6 py-12 text-center text-white sm:px-14 sm:py-14">
            <Image
              src="/images/hero/community-life.jpg"
              alt="Community members standing together outside thatched homes"
              aria-hidden="true"
              fill
              sizes="(min-width: 1152px) 1152px, 100vw"
              quality={50}
              className="object-cover opacity-20"
            />
            <div className="relative mx-auto max-w-3xl">
              <h2 className="font-serif text-3xl/[1.15] sm:text-4xl/[1.15]">
                Become a Child Sponsor Today
              </h2>
              <div className="mt-6 space-y-4 text-dbc-earth-100">
                <p>
                  You can help create opportunities that change a child&apos;s future. Whether you
                  are an individual, a family, a company, an institution, or an international
                  supporter, DBC welcomes you to become part of our Child Sponsorship Programme.
                  Your support can help a child continue their education, access essential
                  services, develop their talents, and pursue their dreams.
                </p>
                <p>
                  By extending that support to families and communities, you also contribute to
                  creating a stronger foundation for children&apos;s futures. To get started, contact
                  Dream Big for Children Organization to request a Child Sponsorship Application
                  Form, learn about the requirements, and discuss the type and duration of support
                  you would like to provide.
                </p>
              </div>
              <Link
                href="/contact"
                className="btn btn-primary btn-lg mt-8"
              >
                Request an Application Form <ArrowRight className="btn-arrow" aria-hidden="true" />
              </Link>
              <p className="mt-8 font-serif text-lg font-bold text-dbc-gold-300">
                Together, we empower children, strengthen families, and build brighter futures for
                communities, breaking the cycle of poverty for generations to come.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
