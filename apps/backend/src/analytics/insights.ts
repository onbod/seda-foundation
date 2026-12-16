import type { Range } from "./range";

export interface Insight {
  id: string;
  title: string;
  /** What the figure measures, in plain words. No causes are claimed. */
  explanation: string;
  period: string;
  figures: { label: string; value: string }[];
  /** CMS link to the supporting analytics tab or management page. */
  href: string;
}

const fmt = (x: number) => x.toLocaleString("en-GB");
const pct = (x: number) => `${x > 0 ? "+" : ""}${x.toFixed(1)}%`;
const periodLabel = (r: Range) => `${r.from} to ${r.to}`;
const prevLabel = (r: Range) => `${r.prevFrom} to ${r.prevTo}`;

interface Inputs {
  range: Range;
  traffic?: { current: { pageViews: number }; previous: { pageViews: number } | null };
  focus?: { name: string; pageViews: number }[];
  articles?: { title: string; views: number }[];
  enquiries?: { current: { total: number; new: number }; previous: { total: number } | null };
  pledges?: { current: { total: number; fulfilmentRate: number | null }; previous: { total: number; fulfilmentRate: number | null } | null };
}

/**
 * Observations calculated from the figures only. Each one is skipped unless the
 * numbers are large enough to say something (no insight from 1 vs 2 views).
 */
export function buildInsights({ range: r, traffic, focus, articles, enquiries, pledges }: Inputs): Insight[] {
  const out: Insight[] = [];

  if (traffic?.previous && traffic.previous.pageViews >= 20 && traffic.current.pageViews >= 20) {
    const c = ((traffic.current.pageViews - traffic.previous.pageViews) / traffic.previous.pageViews) * 100;
    if (Math.abs(c) >= 10) {
      out.push({
        id: "traffic-change",
        title: `Page views ${c > 0 ? "rose" : "fell"} ${Math.abs(c).toFixed(0)}% compared with the previous period`,
        explanation: "Total website page views in the selected period compared with the equal-length period just before it.",
        period: periodLabel(r),
        figures: [
          { label: "This period", value: fmt(traffic.current.pageViews) },
          { label: `Previous (${prevLabel(r)})`, value: fmt(traffic.previous.pageViews) },
          { label: "Change", value: pct(c) },
        ],
        href: "/analytics?tab=traffic",
      });
    }
  }

  if (focus && focus.length) {
    const sorted = [...focus].sort((a, b) => b.pageViews - a.pageViews);
    const total = sorted.reduce((s, a) => s + a.pageViews, 0);
    if (total >= 20 && sorted[0].pageViews > sorted[1].pageViews) {
      out.push({
        id: "focus-leader",
        title: `${sorted[0].name} pages had the most views of the four focus areas`,
        explanation: "Views of each focus area's page on the website. This measures website interest, not programme activity or impact.",
        period: periodLabel(r),
        figures: sorted.map((a) => ({ label: a.name, value: `${fmt(a.pageViews)} views` })),
        href: "/analytics?tab=focus",
      });
    }
  }

  if (articles && articles.length >= 3) {
    const views = articles.map((a) => a.views).sort((a, b) => a - b);
    const median = views[Math.floor(views.length / 2)];
    const top = [...articles].sort((a, b) => b.views - a.views)[0];
    if (top.views >= 20 && median > 0 && top.views >= median * 2) {
      out.push({
        id: "article-standout",
        title: `"${top.title}" had ${(top.views / median).toFixed(1)}× the views of a typical article`,
        explanation: "Views of this article compared with the median views of all articles viewed in the period.",
        period: periodLabel(r),
        figures: [
          { label: "This article", value: `${fmt(top.views)} views` },
          { label: "Median article", value: `${fmt(median)} views` },
          { label: "Articles compared", value: fmt(articles.length) },
        ],
        href: "/analytics?tab=news",
      });
    }
  }

  if (enquiries) {
    const { current, previous } = enquiries;
    if (previous && previous.total >= 3 && current.total >= 3) {
      const c = ((current.total - previous.total) / previous.total) * 100;
      if (Math.abs(c) >= 20) {
        out.push({
          id: "enquiry-change",
          title: `Enquiries ${c > 0 ? "increased" : "decreased"} from ${previous.total} to ${current.total}`,
          explanation: "Messages received through the website's contact form, compared with the equal-length period before.",
          period: periodLabel(r),
          figures: [
            { label: "This period", value: fmt(current.total) },
            { label: `Previous (${prevLabel(r)})`, value: fmt(previous.total) },
            { label: "Change", value: pct(c) },
          ],
          href: "/analytics?tab=enquiries",
        });
      }
    }
    if (current.total >= 5 && current.new / current.total >= 0.5) {
      out.push({
        id: "enquiries-waiting",
        title: `${Math.round((current.new / current.total) * 100)}% of this period's enquiries still have the status "New"`,
        explanation: "Enquiries received in the period whose status hasn't been moved on from New (not yet reviewed, replied to or closed).",
        period: periodLabel(r),
        figures: [
          { label: "Still new", value: fmt(current.new) },
          { label: "Received", value: fmt(current.total) },
        ],
        href: "/contact",
      });
    }
  }

  if (pledges?.previous && pledges.current.total >= 3 && pledges.previous.total >= 3) {
    const a = pledges.current.fulfilmentRate;
    const b = pledges.previous.fulfilmentRate;
    if (a !== null && b !== null && Math.abs(a - b) >= 10) {
      out.push({
        id: "pledge-fulfilment",
        title: `Pledge fulfilment ${a > b ? "rose" : "fell"} from ${b}% to ${a}%`,
        explanation: "Share of pledges made in each period that are now marked Fulfilled. A pledge is a promise; this is not money received through the website.",
        period: periodLabel(r),
        figures: [
          { label: "This period", value: `${a}% of ${pledges.current.total}` },
          { label: `Previous (${prevLabel(r)})`, value: `${b}% of ${pledges.previous.total}` },
        ],
        href: "/analytics?tab=fundraising",
      });
    }
  }

  return out;
}
