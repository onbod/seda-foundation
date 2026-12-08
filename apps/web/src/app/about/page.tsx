import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { Caption, Photo } from "@/components/ui/editorial";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "Dream Big for Children is a non-governmental organisation founded by Mohamed Gbenga, dedicated to uplifting deprived and vulnerable children across Sierra Leone through essential care, protection, and education.",
  path: "/about",
});

const AIMS = [
  { title: "Quality Education", body: "Ensuring that every child has access to free, equitable, and quality primary and secondary education, leading to effective learning outcomes. We aim to support 20 children gaining access to education every academic year." },
  { title: "Child Protection", body: "Working closely with vulnerable children and youth to reunify them with their caregivers, and providing non-formal education and access to essential health services." },
  { title: "Health and Well-being", body: "Promoting the health and well-being of children through nutrition, healthcare, and psychosocial support, ensuring they remain healthy and active in their educational journey." },
  { title: "Empowerment", body: "Empowering children to dream big, supporting their growth, self-reliance, and confidence. Encouraging an economy that feeds itself and has growth potential." },
  { title: "Collaboration", body: "Collaborating with partners, government agencies, and NGOs to maximise impact. Reframing the way Africa is viewed, moving away from an aid model to a self-sustaining approach." },
];

const VALUES = [
  { title: "Compassion", body: "We approach our work with empathy and care, recognising the unique needs of each child." },
  { title: "Equity", body: "We believe in equal opportunities for all children, regardless of their background or abilities." },
  { title: "Empowerment", body: "We empower children to dream big, supporting their growth and development." },
  { title: "Collaboration", body: "We collaborate with partners, government agencies, and NGOs to maximise our impact." },
  { title: "Resilience", body: "We remain steadfast in our commitment to creating a brighter future for Sierra Leone's youth." },
  { title: "Independence", body: "We are independent of any religious and political affiliation and other groups that exist on discrimination against others." },
  { title: "Accountability", body: "We are committed to using resources effectively and being accountable to our beneficiaries and donors." },
];

export default function AboutPage() {
  return (
    <>
      {/* ─── Editorial opening: type-led, light ───────────────────────── */}
      <section className="bg-dbc-earth-50 pb-14 pt-16 sm:pb-20 sm:pt-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8">
          <div className="lg:col-span-7">
            <h1 className="font-serif text-[clamp(3rem,1.8rem+6vw,7rem)] leading-[0.95] text-dbc-green-950">
              Who We Are
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-stone-700 lg:col-span-5 lg:pb-3">
            A community-based nonprofit working to protect, educate and empower children in Sierra Leone.
          </p>
        </div>
      </section>

      <figure>
        <Photo
          src="/images/child-birthday.jpg"
          alt="Children, young people and volunteers holding balloons and signs, including one reading Children must go to school"
          aspect="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]"
          position="object-[50%_62%]"
          sizes="100vw"
          priority
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Caption>Celebrating Dream Big for Children&apos;s second anniversary</Caption>
        </div>
      </figure>

      {/* ─── Founding story: lede, then two-column long-read ──────────── */}
      <article className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xl leading-relaxed text-stone-800 sm:text-2xl sm:leading-relaxed first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-dbc-green-800">
            Dream Big for Children was founded by Mohamed Gbenga, a determined and compassionate young man currently pursuing a Bachelor of Science degree in Economics at Njala University in Sierra Leone. The organisation's mission is to uplift deprived and vulnerable children across the country by providing them with essential care, protection, and education.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-5xl px-4 sm:px-6">
          <div className="gap-12 text-base leading-relaxed text-stone-700 lg:columns-2 [&>p+p]:mt-5 lg:[&>p+p]:mt-0 lg:[&>p]:mb-5 [&>p]:break-inside-avoid">
            <p>
              According to reports, there are over 20,000 children vulnerable and homeless since after the civil war and the outbreak of the Ebola Virus Disease and other natural disasters. Mohamed was deeply moved by this news and began supporting children within his extended family and community. He also extended livelihood assistance to struggling families and empowered young people, especially girls, to access education.
            </p>
            <p>
              Witnessing the harsh living conditions in rural communities—lack of basic necessities, children dropping out of school, inadequate roads, unemployment, and high maternal mortality rates—compelled Mohamed to take a bold step toward helping families and children.
            </p>
            <p>
              Mohamed selflessly allocates his lunch and class fees to provide families and young individuals with medical treatment and educational materials. He also raises awareness about family planning, emphasises the importance of girl child education, and discourages early marriages and teenage pregnancies.
            </p>
          </div>
        </div>

        {/* Pull quote breaks the column flow */}
        <figure className="mx-auto my-16 max-w-5xl border-y border-dbc-green-800/20 px-4 py-12 sm:my-20 sm:px-6">
          <blockquote>
            <p className="text-balance font-serif text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] leading-[1.1] text-dbc-green-900">
              “No child in Bo District should have to choose between school and survival. That’s why we exist.”
            </p>
          </blockquote>
          <figcaption className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-stone-600">
            Mohamed Gbenga, Founder &amp; Executive Director
          </figcaption>
        </figure>

        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="gap-12 text-base leading-relaxed text-stone-700 lg:columns-2 [&>p+p]:mt-5 lg:[&>p+p]:mt-0 lg:[&>p]:mb-5 [&>p]:break-inside-avoid">
            <p>
              One notable act of kindness was when he bought crutches for a disabled child whose crutches were broken and bought slippers for her. This act shows his dedication and compassion towards helping the children in his community.
            </p>
            <p>
              In 2023, fueled by his commitment to children's welfare, Mohamed officially established Dream Big for Children as a non-governmental organisation. The organisation focuses on alternative care for children, child protection, child justice, health, education, and sustainable agriculture.
            </p>
            <p>
              Dream Big for Children continues to make a positive impact, one child at a time, as it strives to create a brighter future for Sierra Leone's youth.
            </p>
          </div>
        </div>
      </article>

      {/* ─── Documentary strip: unequal, staggered frames ─────────────── */}
      <section className="bg-white pb-20 sm:pb-28" aria-label="Our work in pictures">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:grid-cols-12 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
          <figure className="sm:col-span-7">
            <Photo
              src="/images/Child-drama.jpg"
              alt="Children in traditional performance dress with drums, standing with Dream Big for Children staff"
              aspect="aspect-[4/3]"
              sizes="(min-width: 1280px) 720px, (min-width: 640px) 58vw, 100vw"
            />
            <Caption>Children and staff ready for a cultural performance</Caption>
          </figure>
          <figure className="sm:col-span-5 sm:mt-24 lg:col-span-4 lg:col-start-9">
            <Photo
              src="/images/Agri-rice-harvest.jpg"
              alt="A handful of harvested rice held over a full basin"
              aspect="aspect-[4/5]"
              sizes="(min-width: 1280px) 400px, (min-width: 640px) 42vw, 100vw"
            />
            <Caption>Harvested rice. Sustainable agriculture is part of our work with families.</Caption>
          </figure>
        </div>
      </section>

      {/* ─── Our team: wide meeting beside a portrait, then an offset frame ─ */}
      <section id="team" className="bg-dbc-earth-50 py-20 sm:py-28" aria-labelledby="team-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="team-heading" className="text-display-lg text-balance font-serif text-dbc-green-950">Our team</h2>
          <div className="mt-12 grid gap-10 sm:grid-cols-12 sm:gap-6 lg:gap-8">
            <figure className="sm:col-span-8">
              <Photo
                src="/images/staff-engagement102.jpg"
                alt="Staff seated in a circle during a meeting"
                aspect="aspect-[3/2]"
                sizes="(min-width: 1280px) 820px, (min-width: 640px) 66vw, 100vw"
              />
              <Caption>Staff engagement session</Caption>
            </figure>
            <figure className="sm:col-span-4">
              <Photo
                src="/images/staff-engagement101.jpg"
                alt="A staff member leaning in to talk with colleagues at a table"
                aspect="aspect-[4/5] sm:aspect-[3/4]"
                position="object-[50%_30%]"
                sizes="(min-width: 1280px) 400px, (min-width: 640px) 33vw, 100vw"
              />
              <Caption>Working together at the table</Caption>
            </figure>
            <figure className="sm:col-span-8 sm:col-start-5">
              <Photo
                src="/images/staff-engagement104.jpg"
                alt="Staff listening during a training session with a flip chart"
                aspect="aspect-[16/9]"
                position="object-[50%_60%]"
                sizes="(min-width: 1280px) 820px, (min-width: 640px) 66vw, 100vw"
              />
              <Caption>Staff training session</Caption>
            </figure>
          </div>
        </div>
      </section>

      {/* ─── Vision and mission: dark, type-led ───────────────────────── */}
      <section className="bg-dbc-green-950 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div id="vision" className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <h2 className="font-serif text-3xl/[1.15] text-dbc-gold-300 sm:text-4xl/[1.15] lg:col-span-4">Our vision</h2>
            <blockquote className="lg:col-span-8">
              <p className="text-balance font-serif text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] leading-[1.1]">
                “To create a Sierra Leone where every child, regardless of their background, has the opportunity to thrive, dream big, and reach their fullest potential.”
              </p>
            </blockquote>
          </div>

          <div id="mission" className="mt-20 grid gap-8 border-t border-dbc-green-800 pt-16 sm:mt-24 lg:grid-cols-12 lg:gap-12">
            <h2 className="font-serif text-3xl/[1.15] text-dbc-gold-300 sm:text-4xl/[1.15] lg:col-span-4">Our mission</h2>
            <div className="lg:col-span-8">
              <p className="max-w-3xl text-xl leading-relaxed text-dbc-earth-100 sm:text-2xl sm:leading-relaxed">
                To provide hope, material support, and confidence to disadvantaged children in our country. We empower them with the tools they need to turn their dreams into reality. Our focus areas include education, child protection, and sustainable development.
              </p>
              <h3 className="mt-14 font-serif text-2xl text-white">What we aim to achieve</h3>
              <ol className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2">
                {AIMS.map((a, i) => (
                  <li key={a.title} className="border-t border-dbc-green-800 pt-5">
                    <span className="font-serif text-2xl text-dbc-gold-400" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h4 className="mt-2 text-lg font-semibold text-white">{a.title}</h4>
                    <p className="mt-2 text-base leading-relaxed text-dbc-earth-200">{a.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Values: definitions set as a typographic list ───────────── */}
      <section id="values" className="bg-dbc-earth-50 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <h2 className="text-display-lg text-balance font-serif text-dbc-green-950 lg:col-span-4">Our values</h2>
          <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
            {VALUES.map((v) => (
              <div key={v.title} className="border-t border-dbc-green-800/30 pt-5">
                <dt className="font-serif text-2xl text-dbc-green-900">{v.title}</dt>
                <dd className="mt-2 text-base leading-relaxed text-stone-600">{v.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ─── Join us ──────────────────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">Join us</h2>
            <p className="mt-4 text-lg text-stone-600">
              Whether you give, volunteer, partner or share our stories, you can help.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/get-involved" className="inline-flex min-h-[48px] items-center rounded-md bg-dbc-green-700 px-6 text-sm font-semibold text-white hover:bg-dbc-green-800">
              Get Involved
            </Link>
            <Link href="/donate" className="inline-flex min-h-[48px] items-center rounded-md border border-dbc-green-700 px-6 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
              Donation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
