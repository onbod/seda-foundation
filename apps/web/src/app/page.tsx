import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, campaignProgress } from "@/lib/format";
import { HeroBackground } from "@/components/hero-background";
import { NewsletterForm } from "@/components/newsletter-form";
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
    safe(() => api.stories.list({ pageSize: 4 }), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: StoryDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.news.list({ pageSize: 4 }), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: NewsDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.campaigns.list(), { items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 } as { items: CampaignDto[]; total: number; page: number; pageSize: number; totalPages: number }),
    safe(() => api.impact.list(), [] as ImpactMetricDto[]),
  ]);

  const activeCampaigns = campaigns.items.filter((c) => c.status === "ACTIVE");
  const programList = programs.items;
  const latestNews: { id: string; title: string; slug: string; image: string | null; date: string | null; kind: "story" | "news" }[] = [
    ...stories.items.map((s) => ({
      id: s.id, title: s.title, slug: s.slug, image: s.featuredImageUrl ?? null,
      date: s.publishedAt, kind: "story" as const,
    })),
    ...news.items.map((n) => ({
      id: n.id, title: n.title, slug: n.slug, image: n.featuredImageUrl ?? null,
      date: n.publishedAt, kind: "news" as const,
    })),
  ]
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, 4);

  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-dbc-green-950">
        <HeroBackground />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 sm:pb-36 sm:pt-44 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="mt-8 font-serif text-5xl font-bold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              Every child deserves the chance to{" "}
              <span className="relative inline-block bg-dbc-gold-400 px-2 text-dbc-green-950">
                thrive.
                <span className="absolute -bottom-1 left-0 h-1.5 w-full bg-dbc-gold-500/60" aria-hidden />
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-dbc-earth-100">
              Dream Big for Children works with children, families and communities
              across Bo District, protecting, educating and empowering the next
              generation.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 bg-dbc-gold-500 px-8 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
              >
                Donate Here!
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

      {/* ─── Who we are + four pillars ────────────────────────────────── */}
      <section className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-dbc-green-600" />
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-dbc-green-700">Who we are</p>
            </div>
            <h2 className="mt-6 font-serif text-4xl font-bold leading-tight text-dbc-green-950 sm:text-5xl">
              We are a community-based nonprofit working alongside the children and families of Bo District.
            </h2>
            <p className="mt-8 text-lg leading-relaxed text-stone-600">
              Established in Sierra Leone in 2022, Dream Big for Children was founded
              on a simple belief: children thrive when their families and communities
              are strong. We work where we are needed most, and we stay.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-base font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
            >
              Learn about us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-20 grid gap-10 border-t border-stone-300 pt-14 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Community-led",
                body: "Our programmes are shaped by the communities we serve, not decided for them.",
                href: "/about",
                cta: "How we work",
              },
              {
                title: "Child-centred",
                body: "Every decision starts with what is best for the child: safety, learning and dignity.",
                href: "/about/values",
                cta: "Our values",
              },
              {
                title: "Accountable",
                body: "We report openly on what we do, what it costs and what it achieves.",
                href: "/impact",
                cta: "See our impact",
              },
              {
                title: "Rooted locally",
                body: "Our team lives and works in Bo District, so we respond fast and stay long.",
                href: "/where-we-work",
                cta: "Where we work",
              },
            ].map((item) => (
              <div key={item.title} className="border-t-2 border-dbc-green-800 pt-6">
                <h3 className="font-serif text-2xl font-semibold text-dbc-green-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{item.body}</p>
                <Link
                  href={item.href}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-800 transition-colors hover:text-dbc-green-950"
                >
                  {item.cta} <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Join our mission (newsletter) ────────────────────────────── */}
      <section className="bg-dbc-earth-50 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="mx-auto flex justify-center">
            <span className="h-px w-12 bg-dbc-gold-500" />
          </div>
          <h2 className="mt-8 font-serif text-4xl font-bold leading-tight text-dbc-green-950 sm:text-5xl">
            Join our mission to help children in Bo District.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-stone-600">
            Leave your email and we will share stories, updates and ways to get
            involved.
          </p>
          <div className="mx-auto mt-10 max-w-xl text-left">
            <NewsletterForm />
          </div>
        </div>
      </section>

      {/* ─── Full-width image statement ───────────────────────────────── */}
      <section className="relative overflow-hidden bg-dbc-green-950 py-32 text-white sm:py-44">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/images/HeroImage3.jpg)" }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-dbc-green-950/70" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
            We focus on education, protection, health and empowerment, every day and in times of crisis.
          </h2>
          <Link
            href="/our-work"
            className="mt-10 inline-flex items-center gap-2 border-b border-white/50 pb-1 text-base font-semibold text-white transition-colors hover:border-white"
          >
            Learn about our work <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ─── Campaigns ────────────────────────────────────────────────── */}
      {activeCampaigns.length > 0 && (
        <section className="bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-dbc-green-600" />
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-dbc-green-700">Fundraising</p>
                </div>
                <h2 className="mt-4 font-serif text-4xl font-bold text-dbc-green-950 sm:text-5xl">
                  Current campaigns
                </h2>
              </div>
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
                          <div className="h-full bg-dbc-green-700" style={{ width: `${pct}%` }} />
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

      {/* ─── Stories that matter ──────────────────────────────────────── */}
      <section className="bg-dbc-earth-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-dbc-green-600" />
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-dbc-green-700">Stories</p>
              </div>
              <h2 className="mt-4 font-serif text-4xl font-bold text-dbc-green-950 sm:text-5xl">
                Stories that matter
              </h2>
              <p className="mt-4 max-w-xl text-lg text-stone-600">
                Read about our programmes, people and communities.
              </p>
            </div>
            <Link
              href="/stories"
              className="group inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950"
            >
              See all stories <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {latestNews.length > 0 ? (
              latestNews.map((item) => {
                const href = item.kind === "story" ? `/stories/${item.slug}` : `/news/${item.slug}`;
                const category = item.kind === "story" ? "Story" : "News";
                return (
                  <Link key={item.id} href={href} className="group block">
                    <div className="aspect-[4/3] overflow-hidden bg-dbc-green-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image ?? FALLBACK_IMG}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                    </div>
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-dbc-green-700">
                        {category}
                        {item.date && ` · ${formatDate(item.date)}`}
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-dbc-green-950 transition-colors group-hover:text-dbc-green-700">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                );
              })
            ) : (
              <p className="text-stone-500">Stories are on the way. Check back soon.</p>
            )}
          </div>
        </div>
      </section>

      {/* ─── Impact callout ───────────────────────────────────────────── */}
      <section className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-4xl font-bold leading-tight text-dbc-green-950 sm:text-5xl">
            {metrics[0]
              ? `${metrics[0].value} ${metrics[0].label.toLowerCase()} and counting.`
              : "Children in Bo District cannot wait. Your gift helps them today."}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-stone-600">
            Every donation goes directly to programmes that keep children in school,
            safe and healthy. Your support, month after month, changes the course of
            a child's life.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4">
            <Link
              href="/donate"
              className="bg-dbc-gold-500 px-9 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
            >
              Donate Here!
            </Link>
            <Link
              href="/impact"
              className="border-b border-dbc-green-800 pb-1 text-base font-semibold text-dbc-green-900 transition-colors hover:border-dbc-green-950"
            >
              See our impact
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Mailing list ─────────────────────────────────────────────── */}
      <section className="bg-dbc-green-950 py-24 text-white sm:py-32">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="mx-auto flex justify-center">
            <span className="h-px w-12 bg-dbc-gold-400" />
          </div>
          <h2 className="mt-8 font-serif text-4xl font-bold leading-tight sm:text-5xl">
            Sign up for our mailing list.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-dbc-earth-100">
            Stories, campaign updates and ways to help, sent straight to your inbox.
          </p>
          <div className="mx-auto mt-10 max-w-xl text-left">
            <NewsletterForm dark />
          </div>
        </div>
      </section>
    </>
  );
}
