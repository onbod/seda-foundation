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
            To protect, educate and empower children and communities in Sierra Leone 
            so that every child can learn, stay safe, stay healthy, and build a better
            future for themselves and their community.
          </p>
          <p className="mt-6 leading-relaxed text-stone-600">
            We focus on children and communities in Bo District, working alongside
            families and local leaders to strengthen the systems (schools, clinics,
            households and skills pathways) that help children thrive.
          </p>
          <ImageFrame
            label="Programme in action"
            hint="/images/mission-programme.jpg"
            aspect="aspect-[21/9]"
            className="mt-12"
          />
        </div>
      </section>
    </>
  );
}
