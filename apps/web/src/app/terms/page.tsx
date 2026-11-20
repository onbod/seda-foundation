import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading title="Terms of Use" />
        <div className="prose-dbc mt-8">
          <p>
            By using the Dream Big for Children website, you agree to these terms.
            Please read them carefully.
          </p>
          <h2>Use of this website</h2>
          <p>
            This website provides information about Dream Big for Children's work
            and ways to support our mission. Content is provided in good faith and
            may be updated periodically.
          </p>
          <h2>Donations</h2>
          <p>
            Donations are processed securely through our payment partner Monime.
            Donation amounts are final once a payment is successfully completed.
            Refund requests may be made by contacting us.
          </p>
          <h2>Intellectual property</h2>
          <p>
            All content on this website — including text, images and logos — is
            owned by or licensed to Dream Big for Children unless otherwise noted.
            You may not reproduce it without permission.
          </p>
          <h2>Accuracy of information</h2>
          <p>
            While we strive for accuracy, we make no warranties about the
            completeness or reliability of information on this site.
          </p>
          <h2>Contact</h2>
          <p>
            For questions about these terms, contact us at{" "}
            <a href="mailto:dreambigforchildren@gmail.com">dreambigforchildren@gmail.com</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
