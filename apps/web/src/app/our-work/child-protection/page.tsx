import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Child Protection",
  description:
    "DBC's child protection programme focuses on prevention, counselling, family strengthening and child safety in Bo District, Sierra Leone.",
  path: "/our-work/child-protection",
});

export default function ChildProtectionPage() {
  return (
    <ProgrammePage
      heroImage={{ src: "/images/Child101.jpeg", position: "object-[50%_45%]" }}
      title="Child Protection"
      intro="Every child deserves to grow up safe. We work to prevent harm, support children who need it, and strengthen the families that protect them."
      sections={[
        {
          heading: "What we do",
          image: { src: "/images/child102.jpeg", alt: "Children playing safely" },
          body: (
            <>
              <p>
                Child protection is about more than responding to harm. It's about
                building the conditions where children are safe in the first place.
              </p>
              <p>
                We work with families, schools and community members to strengthen
                protection systems and support children who need help.
              </p>
            </>
          ),
        },
        {
          heading: "How it helps",
          image: { src: "/images/child103.jpeg", alt: "Community support for children" },
          body: (
            <ul className="list-disc space-y-2 pl-6">
              <li>Child protection prevention and awareness</li>
              <li>Counselling and psychosocial support</li>
              <li>Family strengthening to keep children safe at home</li>
              <li>Supporting child safety and wellbeing</li>
            </ul>
          ),
        },
        {
          heading: "Why it matters",
          image: { src: "/images/child104.jpeg", alt: "Safe environment for children" },
          body: (
            <>
              <p>
                A child who feels safe can learn, play and dream. Protection is the
                foundation everything else stands on.
              </p>
              <p>
                When children are protected from harm, they can focus on their education,
                build healthy relationships, and develop the confidence they need to
                reach their full potential.
              </p>
            </>
          ),
        },
        {
          heading: "Our approach",
          image: { src: "/images/child105.jpeg", alt: "Working with families" },
          body: (
            <>
              <p>
                We take a community-based approach to child protection, recognizing
                that families, schools, and local leaders all play critical roles in
                keeping children safe.
              </p>
              <p>
                Through awareness campaigns, training sessions, and direct support
                services, we help communities identify risks, respond to concerns,
                and create protective environments where every child can thrive.
              </p>
            </>
          ),
        },
      ]}
      cta={{
        title: "Help us do more",
        description: "Your support helps us reach more children and families across Bo District.",
        linkText: "Donation",
        linkHref: "/donate",
      }}
    />
  );
}
