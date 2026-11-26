import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Dream Big for Children is a non-governmental organisation founded by Mohamed Gbenga, dedicated to uplifting deprived and vulnerable children across Sierra Leone through essential care, protection, and education.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Who We Are"
        description="A community-based nonprofit working to protect, educate and empower children in Sierra Leone."
      />

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <ImageFrame
              label="Team and community photo"
              hint="/images/about-team.jpg"
              aspect="aspect-[3/2]"
              className="mb-10 lg:hidden"
            />
            <SectionHeading eyebrow="Our story" title="Why we exist" />
            <div className="mt-6 space-y-4 leading-relaxed text-stone-600">
              <p>
                Dream Big for Children was founded by Mohamed Gbenga, a determined and compassionate young man currently pursuing a Bachelor of Science degree in Economics at Njala University in Sierra Leone. The organisation's mission is to uplift deprived and vulnerable children across the country by providing them with essential care, protection, and education.
              </p>
              <p>
                According to reports, there are over 20,000 children vulnerable and homeless since after the civil war and the outbreak of the Ebola Virus Disease and other natural disasters. Mohamed was deeply moved by this news and began supporting children within his extended family and community. He also extended livelihood assistance to struggling families and empowered young people, especially girls, to access education.
              </p>
              <p>
                Witnessing the harsh living conditions in rural communities—lack of basic necessities, children dropping out of school, inadequate roads, unemployment, and high maternal mortality rates—compelled Mohamed to take a bold step toward helping families and children.
              </p>
              <p>
                Mohamed selflessly allocates his lunch and class fees to provide families and young individuals with medical treatment and educational materials. He also raises awareness about family planning, emphasises the importance of girl child education, and discourages early marriages and teenage pregnancies.
              </p>
              <p>
                One notable act of kindness was when he bought crutches for a disabled child whose crutches were broken and bought slippers for her. This act shows his dedication and compassion towards helping the children in his community.
              </p>
              <p>
                In 2023, fueled by his commitment to children's welfare, Mohamed officially established Dream Big for Children as a non-governmental organisation. The organisation focuses on alternative care for children, child protection, child justice, health, education, and sustainable agriculture.
              </p>
              <p>
                Dream Big for Children continues to make a positive impact, one child at a time, as it strives to create a brighter future for Sierra Leone's youth.
              </p>
            </div>
          </div>
          <div>
            <ImageFrame
              label="Team and community photo"
              hint="/images/about-team.jpg"
              aspect="aspect-[3/2]"
              className="hidden lg:block"
            />
            <div className="mt-8 rounded-xl bg-dbc-earth-50 p-8">
              <blockquote>
                <p className="font-serif text-2xl font-medium italic leading-relaxed text-dbc-green-900">
                  “No child in Bo District should have to choose between school and
                  survival. That’s why we exist.”
                </p>
                <footer className="mt-4 text-sm font-semibold text-stone-600">
                  Mohamed Gbenga, Founder & Executive Director
                </footer>
              </blockquote>
              <div className="mt-8 space-y-3 text-sm text-stone-600">
                <p><strong className="text-stone-800">Founded:</strong> 2022</p>
                <p><strong className="text-stone-800">Focus:</strong> Bo District, Sierra Leone</p>
                <p><strong className="text-stone-800">Pillars:</strong> Education · Child Protection · Health & Well-being · Empowerment</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Our foundations"
            title="Mission, vision and values"
            description="The principles that guide every programme and every decision."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Link href="/about/mission" className="group rounded-lg border border-stone-200 bg-white p-8 transition-shadow hover:shadow-lg">
              <h3 className="font-serif text-xl font-semibold text-dbc-green-900">Mission</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Provide hope, material support, and confidence to disadvantaged children through education, child protection, and sustainable development.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                Read more <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/about/vision" className="group rounded-lg border border-stone-200 bg-white p-8 transition-shadow hover:shadow-lg">
              <h3 className="font-serif text-xl font-semibold text-dbc-green-900">Vision</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                A Sierra Leone where every child, regardless of background, has the opportunity to thrive, dream big, and reach their fullest potential.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                Read more <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/about/values" className="group rounded-lg border border-stone-200 bg-white p-8 transition-shadow hover:shadow-lg">
              <h3 className="font-serif text-xl font-semibold text-dbc-green-900">Values</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Compassion, equity, empowerment, collaboration, resilience, independence, and accountability.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                Read more <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold text-dbc-green-950">Join us</h2>
          <p className="mt-4 text-lg text-stone-600">
            Whether you give, volunteer, partner or share our stories, you can help.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/get-involved" className="rounded-md bg-dbc-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-dbc-green-800">
              Get Involved
            </Link>
            <Link href="/donate" className="rounded-md border border-dbc-green-700 px-6 py-3 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
              Donate Here!
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
