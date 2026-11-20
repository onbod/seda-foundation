import type { Metadata } from "next";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = {
  title: "Child Protection",
  description:
    "DBC's child protection programme focuses on prevention, counselling, family strengthening and child safety in Bo District, Sierra Leone.",
};

export default function ChildProtectionPage() {
  return (
    <ProgrammePage
      title="Child Protection"
      intro="Every child deserves to grow up safe. We work to prevent harm, support children who need it, and strengthen the families that protect them."
      sections={[
        {
          heading: "What we do",
          body: (
            <>
              <p>
                Child protection is about more than responding to harm — it's about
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
          body: (
            <p>
              A child who feels safe can learn, play and dream. Protection is the
              foundation everything else stands on.
            </p>
          ),
        },
      ]}
    />
  );
}
