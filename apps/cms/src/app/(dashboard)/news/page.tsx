"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, FileText, CheckCircle2, PenLine, Star, Pencil, Eye, Trash2, Tags, Newspaper, Send, EyeOff, ImageOff,
} from "lucide-react";
import { newsApi } from "@/lib/admin-api";
import { SITE_URL } from "@/lib/site";
import {
  PageTitle, Btn, BtnLink, IconBtn, StatGrid, StatTile, Toolbar, SearchBox, FilterSelect, PillTabs,
  TableCard, th, td, tr, Checkbox, Pagination, BulkBar, Badge, EmptyBlock, ErrorBlock, SkeletonRows,
  Modal, FormField, inputClass, useDebounced, useConfirm, useToast, errorText, fmtDate, type BadgeTone,
} from "@/components/admin/kit";

type Tab = "all" | "published" | "drafts" | "featured";

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  PUBLISHED: { label: "Published", tone: "green" },
  DRAFT: { label: "Draft", tone: "grey" },
  REVIEW: { label: "In review", tone: "blue" },
  SCHEDULED: { label: "Scheduled", tone: "violet" },
  ARCHIVED: { label: "Archived", tone: "amber" },
};

const PAGE_SIZE = 20;

export default function NewsPage() {
  const confirm = useConfirm();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);

  const [data, setData] = useState<{ items: any[]; total: number; totalPages: number } | null>(null);
  const [error, setError] = useState("");
  const [stats, setStats] = useState<{ total: number; published: number; drafts: number; featured: number } | null>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);

  const loadStats = useCallback(() => {
    Promise.all([
      newsApi.list({ pageSize: 1 }),
      newsApi.list({ pageSize: 1, status: "PUBLISHED" }),
      newsApi.list({ pageSize: 1, status: "DRAFT" }),
      newsApi.list({ pageSize: 1, featured: "true" }),
    ])
      .then(([a, p, d, f]) => setStats({ total: a.total, published: p.total, drafts: d.total, featured: f.total }))
      .catch(() => setStats(null));
  }, []);

  const load = useCallback(() => {
    setError("");
    const tabStatus = tab === "published" ? "PUBLISHED" : tab === "drafts" ? "DRAFT" : "";
    newsApi
      .list({
        page,
        pageSize: PAGE_SIZE,
        search: q || undefined,
        status: status || tabStatus || undefined,
        categoryId: category || undefined,
        featured: tab === "featured" ? "true" : undefined,
      })
      .then((r) => { setData(r); setSelected(new Set()); })
      .catch((e) => setError(errorText(e, "Articles couldn't be loaded.")));
  }, [page, q, status, category, tab]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadStats(); newsApi.categories().then(setCats).catch(() => {}); }, [loadStats]);
  useEffect(() => { setPage(1); }, [q, status, category, tab]);

  const refresh = () => { load(); loadStats(); };

  async function patch(item: any, changes: Record<string, unknown>, done: string) {
    try {
      await newsApi.update(item.id, changes);
      toast("success", done);
      refresh();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function remove(item: any) {
    if (!(await confirm({ title: "Delete article?", message: `"${item.title}" will be permanently deleted from the website.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await newsApi.remove(item.id);
      toast("success", "Article deleted.");
      refresh();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function bulk(action: "publish" | "unpublish" | "delete") {
    const ids = [...selected];
    if (action === "delete" && !(await confirm({ title: `Delete ${ids.length} articles?`, message: "They will be permanently deleted from the website.", confirmLabel: "Delete", danger: true }))) return;
    setBusy(true);
    const results = await Promise.allSettled(
      ids.map((id) =>
        action === "delete" ? newsApi.remove(id) : newsApi.update(id, { status: action === "publish" ? "PUBLISHED" : "DRAFT" }),
      ),
    );
    setBusy(false);
    const failed = results.filter((r) => r.status === "rejected").length;
    if (failed) toast("error", `${failed} of ${ids.length} couldn't be updated.`);
    else toast("success", action === "delete" ? "Articles deleted." : action === "publish" ? "Articles published." : "Articles moved to drafts.");
    refresh();
  }

  const items = data?.items ?? [];
  const allChecked = items.length > 0 && items.every((i) => selected.has(i.id));

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageTitle
        title="News & Updates"
        description="Create, manage and publish news, stories and announcements."
        actions={
          <>
            <Btn variant="secondary" icon={Tags} onClick={() => setCatsOpen(true)}>Categories</Btn>
            <BtnLink href="/news/new" icon={Plus}>Add News</BtnLink>
          </>
        }
      />

      <StatGrid>
        <StatTile icon={FileText} tone="green" value={stats?.total ?? "–"} label="Total Articles" />
        <StatTile icon={CheckCircle2} tone="blue" value={stats?.published ?? "–"} label="Published" />
        <StatTile icon={PenLine} tone="amber" value={stats?.drafts ?? "–"} label="Drafts" />
        <StatTile icon={Star} tone="violet" value={stats?.featured ?? "–"} label="Featured" />
      </StatGrid>

      <PillTabs<Tab>
        label="Article views"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "all", label: "All", count: stats?.total },
          { value: "published", label: "Published", count: stats?.published },
          { value: "drafts", label: "Drafts", count: stats?.drafts },
          { value: "featured", label: "Featured", count: stats?.featured },
        ]}
      />

      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search news articles…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect
          label="Category"
          value={category}
          onChange={setCategory}
          className="sm:w-48"
          options={[{ value: "", label: "All Categories" }, ...cats.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          className="sm:w-44"
          options={[{ value: "", label: "All Status" }, ...Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label }))]}
        />
      </Toolbar>

      <BulkBar count={selected.size} onClear={() => setSelected(new Set())}>
        <Btn size="sm" variant="secondary" icon={Send} loading={busy} onClick={() => bulk("publish")}>Publish</Btn>
        <Btn size="sm" variant="secondary" icon={EyeOff} loading={busy} onClick={() => bulk("unpublish")}>Unpublish</Btn>
        <Btn size="sm" variant="danger" icon={Trash2} loading={busy} onClick={() => bulk("delete")}>Delete</Btn>
      </BulkBar>

      {error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : (
        <TableCard footer={data && <Pagination page={page} totalPages={data.totalPages} total={data.total} onPage={setPage} noun="articles" />}>
          {!data ? (
            <SkeletonRows />
          ) : items.length === 0 ? (
            <EmptyBlock
              icon={Newspaper}
              title={q || status || category || tab !== "all" ? "No matching articles" : "No articles yet"}
              message={q || status || category || tab !== "all" ? "Try another search or filter." : "Articles you add will appear here and on the website once published."}
              action={!q && !status && !category && tab === "all" ? <BtnLink href="/news/new" icon={Plus}>Add News</BtnLink> : undefined}
            />
          ) : (
            <table className="w-full min-w-[760px]">
              <thead>
                <tr>
                  <th className={`${th} w-10`}>
                    <Checkbox
                      label="Select all articles on this page"
                      checked={allChecked}
                      indeterminate={!allChecked && items.some((i) => selected.has(i.id))}
                      onChange={(v) => setSelected(v ? new Set(items.map((i) => i.id)) : new Set())}
                    />
                  </th>
                  <th className={th}>Title</th>
                  <th className={th}>Category</th>
                  <th className={th}>Status</th>
                  <th className={th}>Published On</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => {
                  const s = STATUS[a.status] ?? { label: a.status, tone: "grey" as BadgeTone };
                  const published = a.status === "PUBLISHED";
                  return (
                    <tr key={a.id} className={tr}>
                      <td className={td}>
                        <Checkbox
                          label={`Select ${a.title}`}
                          checked={selected.has(a.id)}
                          onChange={(v) => setSelected((prev) => { const n = new Set(prev); v ? n.add(a.id) : n.delete(a.id); return n; })}
                        />
                      </td>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          {a.featuredImageUrl ? (
                            <img src={a.featuredImageUrl} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                          ) : (
                            <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-seda-off text-stone-400"><ImageOff className="h-4 w-4" /></span>
                          )}
                          <div className="min-w-0">
                            <Link href={`/news/${a.id}/edit`} className="line-clamp-2 font-semibold text-seda-dark hover:text-seda-green">{a.title}</Link>
                            {a.isFeatured && <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-violet-700"><Star className="h-3 w-3" fill="currentColor" /> Featured</span>}
                          </div>
                        </div>
                      </td>
                      <td className={td}>{a.categoryName ? <Badge tone="lime">{a.categoryName}</Badge> : <span className="text-stone-400">—</span>}</td>
                      <td className={td}><Badge tone={s.tone}>{s.label}</Badge></td>
                      <td className={`${td} whitespace-nowrap`}>{published ? fmtDate(a.publishedAt) : "—"}</td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        <Link href={`/news/${a.id}/edit`} aria-label={`Edit ${a.title}`} title="Edit" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-seda-forest hover:bg-seda-off">
                          <Pencil className="h-[1.1rem] w-[1.1rem]" />
                        </Link>
                        {published ? (
                          <a href={`${SITE_URL}/news/${a.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${a.title} on the website`} title="View on website" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-seda-forest hover:bg-seda-off">
                            <Eye className="h-[1.1rem] w-[1.1rem]" />
                          </a>
                        ) : (
                          <IconBtn label={`Publish ${a.title}`} icon={Send} onClick={() => patch(a, { status: "PUBLISHED" }, "Article published.")} />
                        )}
                        {published && <IconBtn label={`Unpublish ${a.title}`} icon={EyeOff} onClick={() => patch(a, { status: "DRAFT" }, "Article moved to drafts.")} />}
                        <IconBtn
                          label={a.isFeatured ? `Remove ${a.title} from featured` : `Feature ${a.title}`}
                          icon={Star}
                          className={a.isFeatured ? "text-violet-600" : ""}
                          onClick={() => patch(a, { isFeatured: !a.isFeatured }, a.isFeatured ? "Removed from featured." : "Marked as featured.")}
                        />
                        <IconBtn label={`Delete ${a.title}`} icon={Trash2} tone="danger" onClick={() => remove(a)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </TableCard>
      )}

      <CategoriesModal open={catsOpen} onClose={() => setCatsOpen(false)} cats={cats} onCreated={(c) => setCats((p) => [...p, c].sort((a, b) => a.name.localeCompare(b.name)))} />
    </div>
  );
}

function CategoriesModal({ open, onClose, cats, onCreated }: { open: boolean; onClose: () => void; cats: any[]; onCreated: (c: any) => void }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setErr("Enter a category name.");
    if (cats.some((c) => c.name.toLowerCase() === n.toLowerCase())) return setErr("That category already exists.");
    setSaving(true);
    try {
      onCreated(await newsApi.createCategory({ name: n }));
      setName(""); setErr("");
      toast("success", `Category "${n}" added.`);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="News categories">
      <form onSubmit={add} className="flex items-start gap-2">
        <div className="flex-1">
          <FormField label="New category" error={err}>
            {(id) => <input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className={inputClass} placeholder="e.g. Agriculture" />}
          </FormField>
        </div>
        <Btn type="submit" icon={Plus} loading={saving} className="mt-7">Add</Btn>
      </form>
      <ul className="mt-4 divide-y divide-seda-grey rounded-xl border border-seda-grey">
        {cats.length === 0 && <li className="px-4 py-3 text-sm text-stone-500">No categories yet.</li>}
        {cats.map((c) => <li key={c.id} className="px-4 py-2.5 text-sm text-seda-dark">{c.name}</li>)}
      </ul>
    </Modal>
  );
}
