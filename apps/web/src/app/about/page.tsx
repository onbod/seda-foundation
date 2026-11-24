import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Dream Big for Children is a community-based nonprofit established in Sierra Leone in 2022, working with children and communities in Bo District.",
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
                Dream Big for Children was established in Sierra Leone in 2022 by
                Mohamed Gbenga. The organisation grew from a simple conviction:
                children in Bo District deserve more than survival. They deserve
                the chance to learn, to be safe, and to build a future.
              </p>
              <p>
                We work <em>with</em> communities rather than simply doing things
                for them. Parents, teachers, local leaders and children themselves
                shape how our programmes take shape on the ground.
              </p>
              <p>
                Today our focus spans education, child protection, health and
                well-being, and empowerment, always centred on what children and
                their families tell us they need.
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
                Protect, educate and empower children and communities in Sierra Leone.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                Read more <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/about/vision" className="group rounded-lg border border-stone-200 bg-white p-8 transition-shadow hover:shadow-lg">
              <h3 className="font-serif text-xl font-semibold text-dbc-green-900">Vision</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                A Sierra Leone where every child has the opportunity to thrive, learn, and reach their full potential.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                Read more <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/about/values" className="group rounded-lg border border-stone-200 bg-white p-8 transition-shadow hover:shadow-lg">
              <h3 className="font-serif text-xl font-semibold text-dbc-green-900">Values</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Child-centred care, accountability, community participation, equity and sustainability.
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
