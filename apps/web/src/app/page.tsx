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
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url(${FALLBACK_IMG})` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-dbc-green-950 via-dbc-green-950/80 to-dbc-green-900/40" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-dbc-gold-400">
              Bo District · Sierra Leone
            </p>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Every Child Deserves the Chance to Thrive.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-dbc-earth-100">
              Dream Big for Children works with children, families and communities to
              create opportunities for children to learn, stay safe, stay healthy and
              build a better future.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 rounded-md bg-dbc-gold-500 px-7 py-3.5 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
              >
                Give Today
              </Link>
              <Link
                href="/our-work"
                className="inline-flex items-center gap-2 rounded-md border border-white/30 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white/10"
              >
                Explore Our Work
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Mission intro ────────────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeading
              eyebrow="Who we are"
              title="A community-based promise to children"
            />
            <p className="mt-6 text-lg leading-relaxed text-stone-600">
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
              className="mt-8 inline-flex items-center gap-2 font-semibold text-dbc-green-700 hover:text-dbc-green-900"
            >
              Learn About Us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex items-center justify-center rounded-xl bg-dbc-earth-100 p-8">
            <blockquote className="text-center">
              <p className="font-serif text-2xl font-medium italic leading-relaxed text-dbc-green-900">
                “No child in Bo District should have to choose between school and
                survival. That’s why we exist.”
              </p>
              <footer className="mt-4 text-sm font-semibold text-stone-600">
                — Mohamed Gbenga, Founder & Executive Director
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ─── What we do ───────────────────────────────────────────────── */}
      <section className="bg-dbc-earth-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="What we do"
            title="Four pillars of child wellbeing"
            description="Our programmes respond to what children and communities in Bo District have told us they need most."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {programList.length > 0
              ? programList.map((p) => {
                  const meta = PROGRAM_META[p.slug] ?? {
                    href: `/our-work/${p.slug}`,
                    focus: p.shortDescription ?? "",
                  };
                  return (
                    <Link
                      key={p.id}
                      href={meta.href}
                      className="group flex flex-col rounded-lg border border-stone-200 bg-white p-6 transition-shadow hover:shadow-lg"
                    >
                      <h3 className="font-serif text-xl font-semibold text-dbc-green-950 group-hover:text-dbc-green-700">
                        {p.title}
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                        {meta.focus || p.shortDescription}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                        Explore <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </Link>
                  );
                })
              : Object.entries(PROGRAM_META)
                  .filter(([k]) => !["health"].includes(k))
                  .map(([slug, meta]) => {
                    const titles: Record<string, string> = {
                      education: "Education",
                      "child-protection": "Child Protection",
                      "health-and-well-being": "Health & Well-being",
                      empowerment: "Empowerment",
                    };
                    return (
                      <Link
                        key={slug}
                        href={meta.href}
                        className="group flex flex-col rounded-lg border border-stone-200 bg-white p-6 transition-shadow hover:shadow-lg"
                      >
                        <h3 className="font-serif text-xl font-semibold text-dbc-green-950 group-hover:text-dbc-green-700">
                          {titles[slug]}
                        </h3>
                        <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                          {meta.focus}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
                          Explore <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    );
                  })}
          </div>
        </div>
      </section>

      {/* ─── Featured story ───────────────────────────────────────────── */}
      {featuredStory && (
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-dbc-green-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={featuredStory.featuredImageUrl ?? FALLBACK_IMG}
                alt={featuredStory.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <SectionHeading
                eyebrow="Featured story"
                title={featuredStory.title}
              />
              {featuredStory.summary && (
                <p className="mt-6 text-lg leading-relaxed text-stone-600">
                  {featuredStory.summary}
                </p>
              )}
              <Link
                href={`/stories/${featuredStory.slug}`}
                className="mt-8 inline-flex items-center gap-2 rounded-md bg-dbc-green-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-dbc-green-800"
              >
                Read the Story <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── Mission, vision, values ──────────────────────────────────── */}
      <section className="bg-dbc-green-900 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Our purpose"
            title="Mission, vision and values"
          />
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg border border-dbc-green-700 bg-dbc-green-800/50 p-8">
              <h3 className="font-serif text-xl font-semibold text-dbc-gold-300">Mission</h3>
              <p className="mt-4 leading-relaxed text-dbc-earth-100">
                To protect, educate and empower children and communities in Sierra Leone
                so every child can learn, stay safe and thrive.
              </p>
            </div>
            <div className="rounded-lg border border-dbc-green-700 bg-dbc-green-800/50 p-8">
              <h3 className="font-serif text-xl font-semibold text-dbc-gold-300">Vision</h3>
              <p className="mt-4 leading-relaxed text-dbc-earth-100">
                A Sierra Leone where every child has the opportunity to thrive, learn,
                and reach their full potential.
              </p>
            </div>
            <div className="rounded-lg border border-dbc-green-700 bg-dbc-green-800/50 p-8">
              <h3 className="font-serif text-xl font-semibold text-dbc-gold-300">Values</h3>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-dbc-earth-100">
                <li>• Child-centred care</li>
                <li>• Accountability & transparency</li>
                <li>• Community participation</li>
                <li>• Equity & inclusion</li>
                <li>• Sustainability</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Impact ───────────────────────────────────────────────────── */}
      {metrics.length > 0 && (
        <section className="bg-dbc-earth-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              align="center"
              eyebrow="Our impact"
              title="Measuring what matters"
              description="Verified figures from our work in Bo District."
            />
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.id} className="rounded-lg bg-white p-8 text-center shadow-sm">
                  <p className="font-serif text-4xl font-bold text-dbc-green-800">{m.value}</p>
                  <p className="mt-2 text-sm font-semibold text-stone-800">{m.label}</p>
                  {m.description && (
                    <p className="mt-2 text-xs leading-relaxed text-stone-500">{m.description}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link
                href="/impact"
                className="inline-flex items-center gap-2 font-semibold text-dbc-green-700 hover:text-dbc-green-900"
              >
                See our full impact <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── Campaigns ────────────────────────────────────────────────── */}
      {activeCampaigns.length > 0 && (
        <section className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                eyebrow="Fundraising"
                title="Current campaigns"
              />
              <Link href="/donate" className="text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900">
                All ways to give →
              </Link>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeCampaigns.map((c) => {
                const pct = campaignProgress(c.raisedAmount ?? "0", c.goalAmount);
                return (
                  <Link
                    key={c.id}
                    href={`/donate/${c.slug}`}
                    className="group overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-lg"
                  >
                    <div className="aspect-[16/9] bg-dbc-green-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.featuredImageUrl ?? FALLBACK_IMG}
                        alt={c.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-serif text-lg font-semibold text-dbc-green-950 group-hover:text-dbc-green-700">
                        {c.name}
                      </h3>
                      {c.shortDescription && (
                        <p className="mt-2 line-clamp-2 text-sm text-stone-600">{c.shortDescription}</p>
                      )}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-stone-500">
                          <span>{formatCurrency(c.raisedAmount ?? "0", c.currency)} raised</span>
                          <span>of {formatCurrency(c.goalAmount, c.currency)}</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className="h-full rounded-full bg-dbc-green-600"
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
        <section className="bg-dbc-earth-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-16 lg:grid-cols-2">
              <div>
                <SectionHeading eyebrow="Stories" title="Voices from the community" />
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  {stories.items.slice(0, 2).map((s) => (
                    <StoryCard key={s.id} story={s} />
                  ))}
                </div>
                <Link
                  href="/stories"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                >
                  All stories <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div>
                <SectionHeading eyebrow="News" title="Latest updates" />
                <div className="mt-8 space-y-4">
                  {news.items.slice(0, 3).map((n) => (
                    <NewsCard key={n.id} article={n} />
                  ))}
                  {news.items.length === 0 && (
                    <p className="text-sm text-stone-500">News coming soon.</p>
                  )}
                </div>
                <Link
                  href="/news"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                >
                  All news <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── CTA ──────────────────────────────────────────────────────── */}
      <section className="bg-dbc-gold-500 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold text-dbc-green-950 sm:text-4xl">
            Stand with children in Bo District.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-dbc-green-900">
            Your gift helps children learn, stay safe and build futures rooted in their
            own communities.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/donate"
              className="rounded-md bg-dbc-green-800 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-dbc-green-900"
            >
              Give Today
            </Link>
            <Link
              href="/get-involved"
              className="rounded-md border-2 border-dbc-green-800 px-8 py-3.5 text-base font-semibold text-dbc-green-800 transition-colors hover:bg-dbc-green-800 hover:text-white"
            >
              Other Ways to Help
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
