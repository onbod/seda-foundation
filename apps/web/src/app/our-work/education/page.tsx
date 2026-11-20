import type { Metadata } from "next";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = {
  title: "Education",
  description:
    "DBC's education programme provides school materials, uniforms and support to keep children enrolled and learning in Bo District, Sierra Leone.",
};

export default function EducationPage() {
  return (
    <ProgrammePage
      title="Education"
      intro="Education is the foundation of every child's future. We help children stay in school with the materials, uniforms and support they need to learn."
      sections={[
        {
          heading: "What we do",
          body: (
            <>
              <p>
                Many children in Bo District face barriers to staying in school —
                the cost of materials, uniforms and supplies can force families to
                choose between education and other necessities.
              </p>
              <p>
                Our education programme works directly with schools and families to
                remove those barriers and keep children enrolled and learning.
              </p>
            </>
          ),
        },
        {
          heading: "How it helps",
          body: (
            <ul className="list-disc space-y-2 pl-6">
              <li>School materials and learning supplies</li>
              <li>Uniforms so children can attend with dignity</li>
              <li>Supporting school participation and attendance</li>
              <li>Helping children continue their education year after year</li>
            </ul>
          ),
        },
        {
          heading: "Why it matters",
          body: (
            <p>
              Every child who stays in school is a child with more choices, more
              opportunities and more chance to break the cycle of poverty. Education
              is where big dreams begin.
            </p>
          ),
        },
      ]}
    />
  );
}
