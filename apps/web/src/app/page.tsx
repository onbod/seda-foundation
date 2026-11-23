import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, campaignProgress } from "@/lib/format";
import { SectionHeading } from "@/components/ui/section-heading";
import { StoryCard, NewsCard } from "@/components/ui/story-card";
import type { ProgramDto, StoryDto, NewsDto, CampaignDto, ImpactMetricDto } from "@dbc/types";

const PROGRAM_META: Record<string, { href: string; focus: string }> = {
  education: {
    href: "/our-work/education",
    focus: "School materials, uniforms and keeping children enrolled and learning.",
  },
  "child-protection": {
    href: "/our-work/child-protection",
    focus: "Prevention, counselling and family strengthening so every child is safe.",
  },
  "health-and-well-being": {
    href: "/our-work/health",
    focus: "Nutrition, basic healthcare and hygiene education for children and families.",
  },
  health: {
    href: "/our-work/health",
    focus: "Nutrition, basic healthcare and hygiene education for children and families.",
  },
  empowerment: {
    href: "/our-work/empowerment",
    focus: "Skills training and livelihoods that strengthen parents and young people.",
  },
};

const FALLBACK_IMG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><rect fill='#163c2e' width='1200' height='800'/><circle cx='600' cy='380' r='120' fill='#d9a03a' opacity='0.9'/><text x='600' y='700' fill='#f0e7d8' font-family='serif' font-size='42' text-anchor='middle'>Dream Big for Children</text></svg>`,
  );

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [programs, stories, news, campaigns, metrics] = await Promise.all([
    safe(() => api.programs.list(), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: ProgramDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.stories.list({ pageSize: 3 }), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: StoryDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.news.list({ pageSize: 3 }), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: NewsDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.campaigns.list(), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: CampaignDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.impact.list(), [] as ImpactMetricDto[]),
  ]);

  const featuredStory = stories.items[0];
  const activeCampaigns = campaigns.items.filter((c) => c.status === "ACTIVE");
  const programList = programs.items;

  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-dbc-green-950">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url(${FALLBACK_IMG})` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/70 to-dbc-green-950/30" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 sm:pb-32 sm:pt-40 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-4">
              <span className="h-px w-12 bg-dbc-gold-400" />
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-dbc-gold-300">
                Bo District · Sierra Leone · Est. 2022
              </p>
            </div>
            <h1 className="mt-8 font-serif text-5xl font-bold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              Every child deserves the chance to{" "}
              <em className="font-normal italic text-dbc-gold-300">thrive.</em>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-dbc-earth-100">
              Dream Big for Children works with children, families and communities
              across Bo District — protecting, educating and empowering the next
              generation where it matters most.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 bg-dbc-gold-500 px-8 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
              >
                Give Today
              </Link>
              <Link
                href="/our-work"
                className="group inline-flex items-center gap-2 border-b border-white/40 pb-1 text-base font-semibold text-white transition-colors hover:border-white"
              >
                Explore Our Work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Mission intro ────────────────────────────────────────────── */}
      <section className="bg-white py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-dbc-green-600" />
              <p className="eyebrow text-dbc-green-700">Who we are</p>
            </div>
            <h2 className="mt-6 font-serif text-4xl font-bold leading-tight text-dbc-green-950 sm:text-5xl">
              A community-based promise to the children of Bo District.
            </h2>
            <p className="mt-8 text-lg leading-relaxed text-stone-600">
              Established in Sierra Leone in 2022, Dream Big for Children works
              alongside families and communities in Bo District — not for them, but
              with them.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-stone-600">
              We believe no child should have to choose between school and survival.
              Our work centres on education, child protection, health and
              empowerment.
            </p>
            <Link
              href="/about"
              className="mt-10 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-base font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
            >
              Learn About Us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-5 lg:pl-8 lg:border-l lg:border-stone-200">
            <blockquote className="lg:pt-16">
              <p className="pull-quote">
                “No child in Bo District should have to choose between school and
                survival. That’s why we exist.”
              </p>
              <footer className="mt-6 flex items-center gap-4">
                <span className="h-px w-10 bg-dbc-gold-500" />
                <p className="text-sm font-semibold text-stone-600">
                  Mohamed Gbenga
                  <span className="block text-xs font-normal text-stone-500">
                    Founder & Executive Director
                  </span>
                </p>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ─── What we do ───────────────────────────────────────────────── */}
      <section className="bg-dbc-earth-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="What we do"
              title="Four pillars of child wellbeing"
              description="Our programmes respond to what children and communities in Bo District have told us they need most."
            />
            <Link
              href="/our-work"
              className="group inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950"
            >
              All programmes <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-16 border-t border-stone-300">
            {(() => {
              const entries =
                programList.length > 0
                  ? programList
                      .filter((p) => !["health"].includes(p.slug) || programList.length <= 1)
                      .slice(0, 4)
                      .map((p) => ({
                        slug: p.slug,
                        title: p.title,
                        focus: PROGRAM_META[p.slug]?.focus ?? p.shortDescription ?? "",
                        href: PROGRAM_META[p.slug]?.href ?? `/our-work/${p.slug}`,
                      }))
                  : [
                      { slug: "education", title: "Education", focus: PROGRAM_META["education"]?.focus ?? "", href: "/our-work/education" },
                      { slug: "child-protection", title: "Child Protection", focus: PROGRAM_META["child-protection"]?.focus ?? "", href: "/our-work/child-protection" },
                      { slug: "health", title: "Health & Well-being", focus: PROGRAM_META["health-and-well-being"]?.focus ?? "", href: "/our-work/health" },
                      { slug: "empowerment", title: "Empowerment", focus: PROGRAM_META["empowerment"]?.focus ?? "", href: "/our-work/empowerment" },
                    ];
              return entries.map((p, i) => (
                <Link
                  key={p.slug}
                  href={p.href}
                  className="group grid grid-cols-12 items-baseline gap-4 border-b border-stone-300 py-7 transition-colors hover:bg-white/60 sm:gap-8"
                >
                  <span className="col-span-2 font-serif text-sm font-semibold text-dbc-gold-600 sm:col-span-1 sm:text-base">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="col-span-10 font-serif text-2xl font-semibold text-dbc-green-950 transition-colors group-hover:text-dbc-green-700 sm:col-span-4 sm:text-3xl">
                    {p.title}
                  </h3>
                  <p className="col-span-10 col-start-3 text-sm leading-relaxed text-stone-600 sm:col-span-6 sm:col-start-6 sm:text-base">
                    {p.focus}
                  </p>
                  <span className="col-span-1 hidden justify-end sm:flex">
                    <ArrowUpRight className="h-5 w-5 text-stone-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-dbc-green-700" />
                  </span>
                </Link>
              ));
            })()}
          </div>
        </div>
      </section>

      {/* ─── Featured story ───────────────────────────────────────────── */}
      {featuredStory && (
        <section className="bg-white py-24 sm:py-32">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-dbc-green-600" />
                <p className="eyebrow text-dbc-green-700">Featured story</p>
              </div>
              <h2 className="mt-6 font-serif text-4xl font-bold leading-tight text-dbc-green-950 sm:text-5xl">
                {featuredStory.title}
              </h2>
              {featuredStory.summary && (
                <p className="mt-8 text-lg leading-relaxed text-stone-600">
                  {featuredStory.summary}
                </p>
              )}
              <Link
                href={`/stories/${featuredStory.slug}`}
                className="mt-10 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-base font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
              >
                Read the Story <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[4/5] overflow-hidden bg-dbc-green-100 lg:mt-16">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredStory.featuredImageUrl ?? FALLBACK_IMG}
                  alt={featuredStory.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Mission, vision, values ──────────────────────────────────── */}
      <section className="bg-dbc-green-950 py-24 text-white sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-dbc-gold-400" />
            <p className="eyebrow text-dbc-gold-300">Our purpose</p>
          </div>
          <h2 className="mt-6 max-w-2xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
            Mission, vision and values
          </h2>
          <div className="mt-16 grid gap-12 border-t border-dbc-green-800 pt-12 md:grid-cols-3 md:gap-8">
            <div>
              <p className="eyebrow text-dbc-gold-300">Mission</p>
              <p className="mt-5 font-serif text-xl leading-relaxed text-dbc-earth-100">
                To protect, educate and empower children and communities in Sierra
                Leone so every child can learn, stay safe and thrive.
              </p>
            </div>
            <div className="md:border-l md:border-dbc-green-800 md:pl-8">
              <p className="eyebrow text-dbc-gold-300">Vision</p>
              <p className="mt-5 font-serif text-xl leading-relaxed text-dbc-earth-100">
                A Sierra Leone where every child has the opportunity to thrive,
                learn, and reach their full potential.
              </p>
            </div>
            <div className="md:border-l md:border-dbc-green-800 md:pl-8">
              <p className="eyebrow text-dbc-gold-300">Values</p>
              <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-dbc-earth-100">
                <li className="flex gap-3"><span className="text-dbc-gold-400">—</span>Child-centred care</li>
                <li className="flex gap-3"><span className="text-dbc-gold-400">—</span>Accountability & transparency</li>
                <li className="flex gap-3"><span className="text-dbc-gold-400">—</span>Community participation</li>
                <li className="flex gap-3"><span className="text-dbc-gold-400">—</span>Equity & inclusion</li>
                <li className="flex gap-3"><span className="text-dbc-gold-400">—</span>Sustainability</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Impact ───────────────────────────────────────────────────── */}
      {metrics.length > 0 && (
        <section className="bg-dbc-earth-50 py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Our impact"
              title="Measuring what matters"
              description="Verified figures from our work in Bo District."
            />
            <div className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.id} className="border-t-2 border-dbc-green-800 pt-6">
                  <p className="font-serif text-5xl font-bold leading-none text-dbc-green-800">{m.value}</p>
                  <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-stone-800">{m.label}</p>
                  {m.description && (
                    <p className="mt-2 text-sm leading-relaxed text-stone-500">{m.description}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-14">
              <Link
                href="/impact"
                className="inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
              >
                See our full impact <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── Campaigns ────────────────────────────────────────────────── */}
      {activeCampaigns.length > 0 && (
        <section className="bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Fundraising"
                title="Current campaigns"
              />
              <Link
                href="/donate"
                className="group inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950"
              >
                All ways to give <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {activeCampaigns.map((c) => {
                const pct = campaignProgress(c.raisedAmount ?? "0", c.goalAmount);
                return (
                  <Link key={c.id} href={`/donate/${c.slug}`} className="group block">
                    <div className="aspect-[16/10] overflow-hidden bg-dbc-green-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.featuredImageUrl ?? FALLBACK_IMG}
                        alt={c.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                    </div>
                    <div className="mt-5 border-t border-stone-300 pt-5">
                      <h3 className="font-serif text-2xl font-semibold leading-snug text-dbc-green-950 transition-colors group-hover:text-dbc-green-700">
                        {c.name}
                      </h3>
                      {c.shortDescription && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">{c.shortDescription}</p>
                      )}
                      <div className="mt-5">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-semibold text-dbc-green-800">
                            {formatCurrency(c.raisedAmount ?? "0", c.currency)} raised
                          </span>
                          <span className="text-stone-500">
                            of {formatCurrency(c.goalAmount, c.currency)} · {pct}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden bg-stone-200">
                          <div
                            className="h-full bg-dbc-green-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── Latest stories & news ────────────────────────────────────── */}
      {(stories.items.length > 1 || news.items.length > 0) && (
        <section className="bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-16 border-t border-stone-300 pt-14 lg:grid-cols-2">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-dbc-green-600" />
                  <p className="eyebrow text-dbc-green-700">Stories</p>
                </div>
                <h2 className="mt-4 font-serif text-3xl font-bold text-dbc-green-950 sm:text-4xl">
                  Voices from the community
                </h2>
                <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2">
                  {stories.items.slice(0, 2).map((s) => (
                    <StoryCard key={s.id} story={s} />
                  ))}
                </div>
                <Link
                  href="/stories"
                  className="mt-10 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
                >
                  All stories <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="lg:border-l lg:border-stone-200 lg:pl-14">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-dbc-green-600" />
                  <p className="eyebrow text-dbc-green-700">News</p>
                </div>
                <h2 className="mt-4 font-serif text-3xl font-bold text-dbc-green-950 sm:text-4xl">
                  Latest updates
                </h2>
                <div className="mt-6">
                  {news.items.slice(0, 3).map((n) => (
                    <NewsCard key={n.id} article={n} />
                  ))}
                  {news.items.length === 0 && (
                    <p className="mt-6 text-sm text-stone-500">News coming soon.</p>
                  )}
                </div>
                <Link
                  href="/news"
                  className="mt-10 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
                >
                  All news <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-dbc-green-950 py-24 text-white sm:py-32">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${FALLBACK_IMG})` }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="mx-auto flex justify-center">
            <span className="h-px w-12 bg-dbc-gold-400" />
          </div>
          <h2 className="mt-8 font-serif text-4xl font-bold leading-tight sm:text-5xl">
            Stand with children in Bo District.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-dbc-earth-100">
            Your gift helps children learn, stay safe and build futures rooted in
            their own communities.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4">
            <Link
              href="/donate"
              className="bg-dbc-gold-500 px-9 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
            >
              Give Today
            </Link>
            <Link
              href="/get-involved"
              className="border-b border-white/50 pb-1 text-base font-semibold text-white transition-colors hover:border-white"
            >
              Other Ways to Help
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
