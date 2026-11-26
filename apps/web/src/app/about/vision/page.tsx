import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";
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
          <div className="mt-16">
            <SectionHeading eyebrow="About us" title="Executive summary" />
          </div>
          <div className="mt-8 space-y-4 leading-relaxed text-stone-600">
            <p>
              Dream Big for Children is a non-governmental organisation founded by Mohamed Gbenga, a passionate advocate for children's welfare in Sierra Leone. The organisation is dedicated to improving the lives of underprivileged children, ensuring they have the opportunity to reach their full potential, regardless of their background or abilities.
            </p>
            <p>
              The organisation provides a safe home, education, counselling, and recreational activities for vulnerable children. It addresses serious issues such as child protection, child abuse, teenage pregnancy, child sexual abuse, early marriage, HIV/AIDS, STDs, and Female Genital Mutilations.
            </p>
            <p>
              Dream Big for Children collaborates with various ministries like the Ministry of Gender and Children's Affairs, the Ministry of Social Welfare, and international organisations like UNICEF and World Vision. This collaboration enhances child protection and supports the government's work.
            </p>
            <p>
              The organisation is committed to making a positive impact and creating a brighter future for the youth of Sierra Leone. It aims to provide hope, material support, and confidence to disadvantaged children, empowering them with the tools they need to turn their dreams into reality.
            </p>
            <p>
              Dream Big for Children is actively seeking support from individuals, organisations, and government agencies to help expand its reach and impact. Your support can make a significant difference in the lives of Sierra Leone's children. Join us in our mission to create a Sierra Leone where every child has the opportunity to thrive, dream big, and reach its fullest potential.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
