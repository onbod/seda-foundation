import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Dream Big for Children. Simbaru-2, Hanci Road, Bo, Sierra Leone.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        description="Questions, partnership enquiries or just want to say hello? We'd love to hear from you."
      />

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <ImageFrame
              label="Our office in Bo"
              hint="/images/contact-office.jpg"
              aspect="aspect-[3/2]"
              className="mb-10"
            />
            <SectionHeading eyebrow="Reach us" title="Get in touch" />
            <div className="mt-8 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-dbc-green-950">Address</h3>
                  <p className="mt-1 text-stone-600">
                    Simbaru-2, Hanci Road<br />Bo, Sierra Leone
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-dbc-green-950">Phone</h3>
                  <a href="tel:+23276762965" className="mt-1 block text-stone-600 hover:text-dbc-green-700">
                    +232 76 762965
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-dbc-green-950">Email</h3>
                  <a href="mailto:dreambigforchildren@gmail.com" className="mt-1 block text-stone-600 hover:text-dbc-green-700">
                    dreambigforchildren@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 bg-dbc-earth-50 p-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
