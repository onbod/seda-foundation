import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ProgrammePage } from "@/components/programme-page";

export const metadata: Metadata = pageMetadata({
  title: "Education",
  description:
    "DBC's education programme provides school materials, uniforms and support to keep children enrolled and learning in Bo District, Sierra Leone.",
  path: "/our-work/education",
});

export default function EducationPage() {
  return (
    <ProgrammePage
      title="Education"
      intro="Education is the foundation of every child's future. We help children stay in school with the materials, uniforms and support they need to learn."
      sections={[
        {
          heading: "What we do",
          image: { src: "/images/Edu101.jpg", alt: "Children in classroom" },
          body: (
            <>
              <p>
                Many children in Bo District face barriers to staying in school.
                The cost of materials, uniforms and supplies can force families to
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
          image: { src: "/images/Edu102.jpg", alt: "Students with school supplies" },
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
          image: { src: "/images/Edu103.jpg", alt: "Children learning together" },
          body: (
            <>
              <p>
                Every child who stays in school is a child with more choices, more
                opportunities and more chance to break the cycle of poverty. Education
                is where big dreams begin.
              </p>
              <p>
                When children have access to quality education, they gain the knowledge
                and skills they need to build better futures for themselves and their
                communities.
              </p>
            </>
          ),
        },
        {
          heading: "Our approach",
          image: { src: "/images/Edu104.jpg", alt: "Teacher with students" },
          body: (
            <>
              <p>
                We work closely with local schools to understand their specific needs
                and the challenges facing their students. By collaborating with teachers,
                parents, and community leaders, we ensure our support reaches the
                children who need it most.
              </p>
              <p>
                Our approach is rooted in respect for local knowledge and a commitment
                to building sustainable partnerships that strengthen the entire education
                ecosystem.
              </p>
            </>
          ),
        },
        {
          heading: "Learning in action",
          image: { src: "/images/Edu105.jpg", alt: "Classroom activities" },
          body: (
            <>
              <p>
                Through our education programme, children receive the tools they need
                to participate fully in their education. From textbooks and notebooks
                to uniforms and shoes, these essentials make a real difference in
                whether a child can attend school consistently.
              </p>
              <p>
                We also support after-school learning activities and tutoring programmes
                that help children catch up, stay engaged, and develop a love for learning.
              </p>
            </>
          ),
        },
        {
          heading: "Building brighter futures",
          image: { src: "/images/Edu106.jpg", alt: "Students celebrating success" },
          body: (
            <>
              <p>
                The impact of education extends far beyond the classroom. Children who
                complete their education are better equipped to pursue higher learning,
                secure meaningful employment, and contribute to their communities.
              </p>
              <p>
                By investing in education today, we are helping to create a generation
                of informed, skilled, and confident young people ready to lead Sierra
                Leone toward a brighter future.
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
