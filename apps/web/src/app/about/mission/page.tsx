import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export const metadata: Metadata = { title: "Our Mission" };

export default function MissionPage() {
  return (
    <>
      <PageHero title="Our Mission" />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <SectionHeading eyebrow="Mission" title="What drives us every day" />
          <p className="mt-8 text-xl leading-relaxed text-stone-700">
            Dream Big for Sierra Leone exists to provide hope, material support, and confidence to disadvantaged children in our country. We empower them with the tools they need to turn their dreams into reality. Our focus areas include education, child protection, and sustainable development.
          </p>
          <ImageFrame
            label="Programme in action"
            hint="/images/mission-programme.jpg"
            aspect="aspect-[21/9]"
            className="mt-12"
          />
          <div className="mt-16">
            <SectionHeading eyebrow="Our goals" title="What we aim to achieve" />
          </div>
          <div className="mt-8 space-y-6">
            <div>
              <h3 className="font-serif text-lg font-semibold text-dbc-green-900">Quality Education</h3>
              <p className="mt-2 leading-relaxed text-stone-600">
                Ensuring that every child has access to free, equitable, and quality primary and secondary education, leading to effective learning outcomes. We aim to support 20 children gaining access to education every academic year.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-dbc-green-900">Child Protection</h3>
              <p className="mt-2 leading-relaxed text-stone-600">
                Working closely with vulnerable children and youth to reunify them with their caregivers, and providing non-formal education and access to essential health services.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-dbc-green-900">Health and Well-being</h3>
              <p className="mt-2 leading-relaxed text-stone-600">
                Promoting the health and well-being of children through nutrition, healthcare, and psychosocial support, ensuring they remain healthy and active in their educational journey.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-dbc-green-900">Empowerment</h3>
              <p className="mt-2 leading-relaxed text-stone-600">
                Empowering children to dream big, supporting their growth, self-reliance, and confidence. Encouraging an economy that feeds itself and has growth potential.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-dbc-green-900">Collaboration</h3>
              <p className="mt-2 leading-relaxed text-stone-600">
                Collaborating with partners, government agencies, and NGOs to maximise impact. Reframing the way Africa is viewed, moving away from an aid model to a self-sustaining approach.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
