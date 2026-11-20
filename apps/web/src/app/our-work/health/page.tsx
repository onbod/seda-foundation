import type { Metadata } from "next";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = {
  title: "Health & Well-being",
  description:
    "DBC's health & well-being programme supports children through nutrition, basic healthcare and hygiene education in Bo District, Sierra Leone.",
};

export default function HealthPage() {
  return (
    <ProgrammePage
      title="Health & Well-being"
      intro="A healthy child can learn and thrive. We support children's health through nutrition, basic healthcare and hygiene education."
      sections={[
        {
          heading: "What we do",
          body: (
            <>
              <p>
                Health challenges — from nutrition gaps to preventable illness — can
                keep children out of school and limit their futures.
              </p>
              <p>
                Our health & well-being programme works with families and community
                health structures to support children's physical wellbeing.
              </p>
            </>
          ),
        },
        {
          heading: "How it helps",
          body: (
            <ul className="list-disc space-y-2 pl-6">
              <li>Nutrition support for growing children</li>
              <li>Basic healthcare access and referrals</li>
              <li>Hygiene education for children and families</li>
              <li>Health and wellbeing for the whole family</li>
            </ul>
          ),
        },
        {
          heading: "Why it matters",
          body: (
            <p>
              Well-being is not a luxury — it's the foundation of learning, growth
              and the ability to reach a child's full potential.
            </p>
          ),
        },
      ]}
    />
  );
}
