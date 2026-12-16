"use client";

/**
 * Dashboard panels with the latest website messages, donation enquiries and pledges,
 * each linking to the item on its full page. Panels outside the user's role are left out.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, HandCoins, HandHeart, Inbox } from "lucide-react";
import type { PledgeDto } from "@dbc/types";
import { contactApi, pledgesApi } from "@/lib/admin-api";
import { ENQUIRY_ROLES, FINANCE_ROLES, hasRole } from "@/lib/site";
import { MESSAGE_STATUS } from "@/components/admin/message-detail";
import { Badge, fmtDate, fmtMoney, type BadgeTone } from "@/components/admin/kit";

const card = "rounded-2xl border border-seda-grey bg-white shadow-[0_1px_3px_rgba(3,39,30,0.06)]";

const PLEDGE_STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  NEW: { label: "Pending", tone: "amber" },
  CONTACTED: { label: "Contacted", tone: "blue" },
  CONFIRMED: { label: "Confirmed", tone: "blue" },
  PARTIALLY_FULFILLED: { label: "Partly fulfilled", tone: "violet" },
  FULFILLED: { label: "Fulfilled", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "grey" },
  EXPIRED: { label: "Expired", tone: "red" },
};

type Load<T> = { items: T[]; total: number } | "error" | null;

function useList<T>(enabled: boolean, fetcher: () => Promise<{ items: T[]; total: number }>) {
  const [state, setState] = useState<Load<T>>(null);
  useEffect(() => {
    if (!enabled) return;
    fetcher().then((r) => setState({ items: r.items, total: r.total })).catch(() => setState("error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
  return state;
}

function Panel<T>({
  title, icon: Icon, href, linkLabel, state, empty, render,
}: {
  title: string; icon: typeof Inbox; href: string; linkLabel: string; state: Load<T>; empty: string; render: (item: T) => React.ReactNode;
}) {
  return (
    <section className={`${card} flex min-w-0 flex-col p-5`} aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-seda-forest">
          <Icon className="h-5 w-5" /> {title}
          {state && state !== "error" && state.total > 0 && <span className="rounded-full bg-seda-off px-2 text-xs font-semibold text-stone-600">{state.total}</span>}
        </h2>
        <Link href={href} className="inline-flex items-center gap-0.5 text-sm font-semibold text-seda-forest underline-offset-4 hover:underline">
          {linkLabel} <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
      {state === null ? (
        <ul className="mt-4 space-y-3" aria-hidden="true">{[0, 1, 2].map((i) => <li key={i} className="h-12 animate-pulse rounded-xl bg-seda-off" />)}</ul>
      ) : state === "error" ? (
        <p className="mt-6 text-sm text-stone-500">Couldn&rsquo;t load this right now.</p>
      ) : state.items.length === 0 ? (
        <p className="mt-6 py-4 text-center text-sm text-stone-500">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-seda-grey">{state.items.map(render)}</ul>
      )}
    </section>
  );
}

export function DashboardInbox({ roles }: { roles: string[] }) {
  const seeMessages = hasRole(roles, ENQUIRY_ROLES);
  const seeFinance = hasRole(roles, FINANCE_ROLES);
  const messages = useList(seeMessages, () => contactApi.list({ pageSize: 5, folder: "all" }));
  const donations = useList(seeFinance, () => contactApi.list({ pageSize: 5, folder: "all", type: "donation" }));
  const pledges = useList<PledgeDto>(seeFinance, () => pledgesApi.list({ pageSize: 5 }));

  if (!seeMessages && !seeFinance) return null;

  const message = (m: any) => {
    const st = MESSAGE_STATUS[m.status];
    return (
      <li key={m.id}>
        <Link href={`/contact?open=${m.id}`} className="flex items-start gap-3 rounded-lg py-3 hover:bg-seda-off/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.isRead ? "bg-transparent" : "bg-seda-green"}`} aria-label={m.isRead ? undefined : "Unread"} />
          <span className="min-w-0 flex-1">
            <span className={`block truncate text-sm ${m.isRead ? "text-seda-dark" : "font-bold text-seda-dark"}`}>{m.name}</span>
            <span className="block truncate text-xs text-stone-500">{m.subject}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-xs text-stone-500">{fmtDate(m.createdAt)}</span>
            {st && <Badge tone={st.tone}>{st.label}</Badge>}
          </span>
        </Link>
      </li>
    );
  };

  return (
    <div className={`grid gap-4 ${seeMessages && seeFinance ? "lg:grid-cols-3" : seeFinance ? "lg:grid-cols-2" : ""}`}>
      {seeMessages && (
        <Panel title="Latest messages" icon={Inbox} href="/contact" linkLabel="Inbox" state={messages}
          empty="No messages from the website yet." render={message} />
      )}
      {seeFinance && (
        <Panel title="Donation enquiries" icon={HandCoins} href="/donations" linkLabel="Donations" state={donations}
          empty="No donation enquiries yet." render={message} />
      )}
      {seeFinance && (
        <Panel<PledgeDto> title="Latest pledges" icon={HandHeart} href="/pledges" linkLabel="Pledges" state={pledges}
          empty="No pledges yet."
          render={(p) => {
            const st = PLEDGE_STATUS[p.status] ?? { label: p.status, tone: "grey" as BadgeTone };
            return (
              <li key={p.id}>
                <Link href="/pledges" className="flex items-start gap-3 rounded-lg py-3 hover:bg-seda-off/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-seda-dark">{p.organisation || p.name}</span>
                    <span className="block truncate text-xs text-stone-500">
                      {p.pledgeType === "IN_KIND" ? "In-kind" : fmtMoney(p.amount, p.currency)} · {p.reference}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs text-stone-500">{fmtDate(p.createdAt)}</span>
                    <Badge tone={st.tone}>{st.label}</Badge>
                  </span>
                </Link>
              </li>
            );
          }} />
      )}
    </div>
  );
}
