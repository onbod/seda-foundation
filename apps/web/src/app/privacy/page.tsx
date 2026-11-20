import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading title="Privacy Policy" />
        <div className="prose-dbc mt-8">
          <p>
            Dream Big for Children ("DBC", "we", "us") respects your privacy. This
            policy explains what information we collect through this website and how
            we use it.
          </p>
          <h2>Information we collect</h2>
          <ul>
            <li>Contact details you submit through our contact form or newsletter signup.</li>
            <li>Donation details needed to process your contribution and send receipts.</li>
            <li>Basic technical data (such as browser type) collected automatically.</li>
          </ul>
          <h2>How we use your information</h2>
          <ul>
            <li>To respond to enquiries and provide requested information.</li>
            <li>To process donations and send confirmation receipts.</li>
            <li>To send newsletters you have consented to receive.</li>
            <li>To improve our website and programmes.</li>
          </ul>
          <h2>Payments</h2>
          <p>
            Donations are processed by our payment partner Monime. We never see or
            store your full card or mobile money credentials on our systems.
          </p>
          <h2>Your rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal
            data at any time by contacting us at{" "}
            <a href="mailto:dreambigforchildren@gmail.com">dreambigforchildren@gmail.com</a>.
          </p>
          <h2>Contact</h2>
          <p>
            Questions about this policy? Contact us at Simbaru-2, Hanci Road, Bo,
            Sierra Leone, or email{" "}
            <a href="mailto:dreambigforchildren@gmail.com">dreambigforchildren@gmail.com</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
