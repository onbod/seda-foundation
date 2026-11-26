import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";

export const metadata: Metadata = { title: "Our Vision" };

export default function VisionPage() {
  return (
    <>
      <PageHero title="Our Vision" />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="font-serif text-3xl font-medium italic leading-relaxed text-dbc-green-900 sm:text-4xl">
            "To create a Sierra Leone where every child, regardless of their background, has the opportunity to thrive, dream big, and reach their fullest potential."
          </p>
          <ImageFrame
            label="Children learning and playing"
            hint="/images/vision-children.jpg"
            aspect="aspect-[21/9]"
            className="mt-14"
          />
        </div>
      </section>
    </>
  );
}
