"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, BarChart3, Info, Minus, Table2 } from "lucide-react";
import { card } from "@/components/admin/kit";

/**
 * Chart colours. Slot 1 is SEDA brand green; the rest are a colour-blind-checked
 * set (validated in order) for breakdowns. Several are under 3:1 contrast on
 * white, so every chart also prints its values as text and has a table view.
 */
export const SERIES: string[] & { [i: number]: string } = ["#19A65A", "#257de0", "#f47230", "#6a4ce2", "#f2a600", "#ee7fac"];
const PREVIOUS = "#8C9A93";
const GRID = "#E7ECE8";
const AXIS = "#C9D1CC";
const INK2 = "#5F6B66";

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => setWidth(Math.floor(entries[0]?.contentRect.width ?? 0)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A rounded-up axis maximum and its tick step. */
function niceScale(max: number, ticks = 4) {
  if (max <= 0) return { max: ticks, step: 1 };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  return { max: Math.ceil(max / step) * step, step };
}
const compact = (v: number) => (v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}M` : v >= 10_000 ? `${Math.round(v / 1000)}k` : v.toLocaleString("en-GB"));

// ─── Info tip & cards ─────────────────────────────────────────────────────

/** A small (i) button that shows a metric's definition on hover or focus. */
export function InfoTip({ text }: { text: string }) {
  const id = useId();
  return (
    <span className="group relative inline-flex align-middle">
      <button type="button" aria-describedby={id} className="rounded-full p-0.5 text-stone-400 hover:text-seda-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green">
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">What this means</span>
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none invisible absolute left-1/2 top-full z-30 mt-2 w-64 -translate-x-1/2 rounded-xl bg-seda-dark px-3 py-2 text-xs font-normal normal-case leading-relaxed tracking-normal text-white opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

/**
 * One headline figure with its comparison. The percentage is only shown when
 * there is a non-zero previous value to compare with.
 */
export function KpiCard({
  label, value, definition, change, previous, lowerIsBetter, href, note,
}: {
  label: string;
  value: string;
  definition: string;
  change?: number | null;
  previous?: string | null;
  lowerIsBetter?: boolean;
  href?: string;
  note?: string;
}) {
  const hasChange = change !== null && change !== undefined;
  const good = hasChange && (lowerIsBetter ? change! < 0 : change! > 0);
  const flat = hasChange && change === 0;
  const Icon = !hasChange || flat ? Minus : change! > 0 ? ArrowUpRight : ArrowDownRight;
  const body = (
    <>
      <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
        <span className="min-w-0 truncate">{label}</span>
        <InfoTip text={definition} />
      </p>
      <p className="mt-2 break-words font-serif text-2xl font-extrabold leading-tight text-seda-dark sm:text-[1.65rem]">{value}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-stone-500">
        {hasChange ? (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${flat ? "bg-seda-off text-stone-600" : good ? "bg-[#DDF3D0] text-[#0B4935]" : "bg-red-50 text-red-700"}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {change! > 0 ? "+" : ""}
            {change}%
          </span>
        ) : null}
        {previous !== undefined && previous !== null ? <span>vs {previous} before</span> : previous === null ? <span>No earlier data to compare</span> : null}
      </p>
      {note && <p className="mt-1 text-xs text-stone-500">{note}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`${card} block p-4 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green sm:p-5`}>
      {body}
    </Link>
  ) : (
    <div className={`${card} p-4 sm:p-5`}>{body}</div>
  );
}

export function KpiGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}

/** Section card with a title, optional definition and a chart/table toggle. */
export function ChartCard({
  title, description, children, table, actions, className = "",
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  table?: { columns: string[]; rows: (string | number | null | undefined)[][] };
  actions?: React.ReactNode;
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className={`${card} min-w-0 p-4 sm:p-5 ${className}`}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-serif text-base font-bold text-seda-forest">{title}</h3>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-stone-500">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {table && (
            <button
              type="button"
              onClick={() => setAsTable(!asTable)}
              aria-pressed={asTable}
              className="inline-flex items-center gap-1 rounded-lg border border-seda-grey px-2 py-1 text-xs font-semibold text-seda-dark hover:bg-seda-off focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green"
            >
              {asTable ? <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" /> : <Table2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {asTable ? "Chart" : "Table"}
            </button>
          )}
        </div>
      </div>
      {asTable && table ? <DataTable columns={table.columns} rows={table.rows} /> : children}
    </section>
  );
}

export function DataTable({ columns, rows, empty = "No data for this period." }: { columns: string[]; rows: React.ReactNode[][]; empty?: string }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-stone-500">{empty}</p>;
  return (
    <div className="max-h-[28rem] overflow-auto rounded-xl border border-seda-grey">
      <table className="w-full min-w-max text-sm">
        <thead className="sticky top-0">
          <tr>
            {columns.map((c, i) => (
              <th key={c} className={`whitespace-nowrap bg-seda-off px-3 py-2 text-xs font-semibold uppercase tracking-wide text-stone-600 ${i ? "text-right" : "text-left"}`}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-seda-grey">
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 text-seda-dark ${j ? "whitespace-nowrap text-right tabular-nums" : ""}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-seda-grey bg-seda-off/60 px-4 py-8 text-center">
      <BarChart3 className="mx-auto h-7 w-7 text-stone-300" aria-hidden="true" />
      <p className="mt-2 text-sm font-semibold text-seda-dark">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">{children}</div>}
    </div>
  );
}

// ─── Legend ───────────────────────────────────────────────────────────────

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <svg width="18" height="8" aria-hidden="true">
            <line x1="1" y1="4" x2="17" y2="4" stroke={i.color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={i.dashed ? "3 3" : undefined} />
          </svg>
          {i.label}
        </li>
      ))}
    </ul>
  );
}

// ─── Line chart over time ─────────────────────────────────────────────────

export interface LineSeries { name: string; color: string; values: number[]; dashed?: boolean; area?: boolean }

/** Lines over time with a crosshair tooltip. All series share one y-axis (same measure). */
export function TimeChart({
  labels, longLabels, series, height = 240, format = (v: number) => v.toLocaleString("en-GB"),
}: {
  labels: string[];
  longLabels: string[];
  series: LineSeries[];
  height?: number;
  format?: (v: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { top: 10, right: 12, bottom: 26, left: 40 };
  const w = Math.max(0, width - m.left - m.right);
  const h = height - m.top - m.bottom;
  const count = labels.length;
  const { max, step } = niceScale(Math.max(0, ...series.flatMap((s) => s.values)));
  const x = (i: number) => (count <= 1 ? w / 2 : (i / (count - 1)) * w);
  const y = (v: number) => h - (v / max) * h;
  const every = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(w / 64))));
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    setHover(count <= 1 ? 0 : Math.max(0, Math.min(count - 1, Math.round((px / w) * (count - 1)))));
  }

  return (
    <div ref={ref} className="relative w-full select-none">
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={`${series.map((s) => s.name).join(", ")} over time`}>
          <g transform={`translate(${m.left},${m.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke={t === 0 ? AXIS : GRID} strokeWidth={1} />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK2}>{compact(t)}</text>
              </g>
            ))}
            {labels.map((l, i) =>
              i % every === 0 ? (
                <text key={i} x={x(i)} y={h + 18} textAnchor={count > 1 && i === 0 ? "start" : "middle"} fontSize={11} fill={INK2}>{l}</text>
              ) : null,
            )}
            {series.map((s) =>
              s.area && count > 1 ? (
                <path
                  key={`${s.name}-area`}
                  d={`M${x(0)},${h} ${s.values.map((v, i) => `L${x(i)},${y(v)}`).join(" ")} L${x(count - 1)},${h} Z`}
                  fill={s.color}
                  opacity={0.1}
                />
              ) : null,
            )}
            {series.map((s) => (
              <path
                key={s.name}
                d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={s.dashed ? "4 4" : undefined}
              />
            ))}
            {count === 1 && series.map((s) => <circle key={s.name} cx={x(0)} cy={y(s.values[0] ?? 0)} r={4} fill={s.color} />)}
            {hover !== null && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} stroke={AXIS} strokeWidth={1} />
                {series.map((s) => (
                  <circle key={s.name} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />
                ))}
              </g>
            )}
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill="transparent"
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </g>
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div
          className="pointer-events-none absolute top-1 z-20 min-w-[9rem] rounded-xl bg-seda-dark px-3 py-2 text-xs text-white shadow-lg"
          style={x(hover) + m.left > width / 2 ? { right: width - (x(hover) + m.left) + 10 } : { left: x(hover) + m.left + 10 }}
        >
          <p className="mb-1 font-semibold">{longLabels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="font-semibold tabular-nums">{format(s.values[hover] ?? 0)}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Columns over time (one measure) ──────────────────────────────────────

export function ColumnChart({
  labels, longLabels, values, name, color = SERIES[0], height = 200,
}: {
  labels: string[];
  longLabels: string[];
  values: number[];
  name: string;
  color?: string;
  height?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { top: 10, right: 8, bottom: 26, left: 36 };
  const w = Math.max(0, width - m.left - m.right);
  const h = height - m.top - m.bottom;
  const count = Math.max(1, values.length);
  const { max, step } = niceScale(Math.max(0, ...values));
  const band = w / count;
  const bar = Math.max(2, Math.min(28, band - 2));
  const y = (v: number) => h - (v / max) * h;
  const every = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(w / 56))));
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  return (
    <div ref={ref} className="relative w-full select-none">
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={`${name} over time`}>
          <g transform={`translate(${m.left},${m.top})`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke={t === 0 ? AXIS : GRID} />
                <text x={-8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK2}>{compact(t)}</text>
              </g>
            ))}
            {values.map((v, i) => {
              const cx = band * i + band / 2;
              const top = y(v);
              const bh = h - top;
              return (
                <g key={i} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                  <rect x={band * i} y={0} width={band} height={h} fill="transparent" />
                  {v > 0 && (
                    // Rounded top, square base on the axis.
                    <path
                      d={`M${cx - bar / 2},${h} V${top + Math.min(4, bh)} Q${cx - bar / 2},${top} ${cx - bar / 2 + Math.min(4, bar / 2)},${top} H${cx + bar / 2 - Math.min(4, bar / 2)} Q${cx + bar / 2},${top} ${cx + bar / 2},${top + Math.min(4, bh)} V${h} Z`}
                      fill={color}
                      opacity={hover === null || hover === i ? 1 : 0.55}
                    />
                  )}
                  {i % every === 0 && <text x={cx} y={h + 18} textAnchor="middle" fontSize={11} fill={INK2}>{labels[i]}</text>}
                </g>
              );
            })}
          </g>
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div
          className="pointer-events-none absolute top-1 z-20 rounded-xl bg-seda-dark px-3 py-2 text-xs text-white shadow-lg"
          style={band * hover + m.left > width / 2 ? { right: width - (band * hover + m.left) + 6 } : { left: band * (hover + 1) + m.left + 6 }}
        >
          <p className="font-semibold">{longLabels[hover]}</p>
          <p>
            {name}: <span className="font-semibold tabular-nums">{(values[hover] ?? 0).toLocaleString("en-GB")}</span>
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Ranked bars ──────────────────────────────────────────────────────────

/** A ranked list with proportional bars; labels and values are always shown as text. */
export function BarList({
  items, color = SERIES[0], format = (v: number) => v.toLocaleString("en-GB"), empty = "No data for this period.",
}: {
  items: { label: string; value: number; sub?: string; href?: string; external?: boolean }[];
  color?: string;
  format?: (v: number) => string;
  empty?: string;
}) {
  if (!items.length || items.every((i) => i.value === 0)) return <p className="py-6 text-center text-sm text-stone-500">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ol className="space-y-2.5">
      {items.map((i, idx) => {
        const label = i.href ? (
          i.external ? (
            <a href={i.href} target="_blank" rel="noopener noreferrer" className="hover:text-seda-green hover:underline">{i.label}</a>
          ) : (
            <Link href={i.href} className="hover:text-seda-green hover:underline">{i.label}</Link>
          )
        ) : (
          i.label
        );
        return (
          <li key={`${i.label}-${idx}`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-seda-dark" title={i.label}>{label}</span>
              <span className="shrink-0 font-semibold tabular-nums text-seda-dark">{format(i.value)}</span>
            </div>
            {i.sub && <p className="truncate text-xs text-stone-500">{i.sub}</p>}
            <div className="mt-1 h-2 w-full rounded-full bg-seda-off">
              <div className="h-2 rounded-full" style={{ width: `${Math.max(1, (i.value / max) * 100)}%`, background: color }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ─── 100% distribution bar ────────────────────────────────────────────────

/** Shares of a whole: one segmented bar plus a legend with counts and percentages. */
export function Distribution({ items, empty = "No data for this period." }: { items: { label: string; value: number }[]; empty?: string }) {
  const total = items.reduce((s, i) => s + i.value, 0);
  if (!total) return <p className="py-6 text-center text-sm text-stone-500">{empty}</p>;
  // Colour follows the category's position in the list given (fixed order), not its rank.
  const shown = items.map((i, idx) => ({ ...i, color: SERIES[idx % SERIES.length] })).filter((i) => i.value > 0);
  return (
    <div>
      <div className="flex h-3.5 w-full gap-[2px] overflow-hidden rounded-full" role="img" aria-label={shown.map((s) => `${s.label} ${s.value}`).join(", ")}>
        {shown.map((s) => (
          <div key={s.label} style={{ width: `${(s.value / total) * 100}%`, background: s.color }} title={`${s.label}: ${s.value}`} />
        ))}
      </div>
      <ul className="mt-3 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
        {items.map((i, idx) => (
          <li key={i.label} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: SERIES[idx % SERIES.length] }} aria-hidden="true" />
              <span className="truncate text-seda-dark">{i.label}</span>
            </span>
            <span className="shrink-0 tabular-nums text-stone-600">
              <span className="font-semibold text-seda-dark">{i.value.toLocaleString("en-GB")}</span> · {Math.round((i.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const PREVIOUS_COLOR = PREVIOUS;
