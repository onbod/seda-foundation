"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus, Pencil, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, LayoutGrid, List, UsersRound, ExternalLink,
} from "lucide-react";
import { boardMembersApi } from "@/lib/admin-api";
import { SITE_URL } from "@/lib/site";
import {
  PageTitle, BtnLink, IconBtn, Toolbar, SearchBox, FilterSelect, TableCard, th, td, tr, Badge, EmptyBlock, ErrorBlock,
  SkeletonRows, card, useConfirm, useToast, errorText,
} from "@/components/admin/kit";

type Member = { id: string; name: string; role: string; photoUrl: string | null; bio: string | null; tagline: string | null; isActive: boolean; displayOrder: number };

function initials(n: string) {
  return n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export default function BoardMembersPage() {
  const confirm = useConfirm();
  const toast = useToast();
  const [all, setAll] = useState<Member[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError("");
    boardMembersApi.list({ pageSize: 200 }).then((r) => setAll(r.items)).catch((e) => setError(errorText(e, "Board members couldn't be loaded.")));
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    const v = localStorage.getItem("seda-cms-board-view");
    if (v === "table" || v === "cards") setView(v);
  }, []);
  const switchView = (v: "cards" | "table") => { setView(v); localStorage.setItem("seda-cms-board-view", v); };

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (all ?? []).filter((m) =>
      (!status || (status === "published" ? m.isActive : !m.isActive)) &&
      (!q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)));
  }, [all, search, status]);
  const filtered = !!(search.trim() || status);

  async function togglePublish(m: Member) {
    try {
      await boardMembersApi.update(m.id, { isActive: !m.isActive });
      toast("success", m.isActive ? `${m.name} is hidden from the website.` : `${m.name} is shown on the website.`);
      load();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function remove(m: Member) {
    if (!(await confirm({ title: "Delete board member?", message: `${m.name}'s profile will be permanently removed from the CMS and the website. To hide it for now, unpublish instead.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await boardMembersApi.remove(m.id);
      toast("success", "Board member deleted.");
      load();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  /** Moves a member one place up or down, renumbering the whole list so the order is unambiguous. */
  async function move(m: Member, dir: -1 | 1) {
    if (!all) return;
    const list = [...all];
    const i = list.findIndex((x) => x.id === m.id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j]!, list[i]!];
    const changes = list.map((x, idx) => ({ x, order: idx + 1 })).filter(({ x, order }) => x.displayOrder !== order);
    setAll(list.map((x, idx) => ({ ...x, displayOrder: idx + 1 })));
    setBusy(true);
    try {
      await Promise.all(changes.map(({ x, order }) => boardMembersApi.update(x.id, { displayOrder: order })));
    } catch (e) {
      toast("error", errorText(e, "The new order couldn't be saved."));
      load();
    } finally {
      setBusy(false);
    }
  }

  const actions = (m: Member, idx: number) => (
    <>
      {!filtered && <IconBtn label={`Move ${m.name} up`} icon={ArrowUp} disabled={busy || idx === 0} onClick={() => move(m, -1)} />}
      {!filtered && <IconBtn label={`Move ${m.name} down`} icon={ArrowDown} disabled={busy || idx === items.length - 1} onClick={() => move(m, 1)} />}
      <Link href={`/board-members/${m.id}/edit`} aria-label={`Edit ${m.name}`} title="Edit" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-seda-forest hover:bg-seda-off"><Pencil className="h-[1.1rem] w-[1.1rem]" /></Link>
      <IconBtn label={m.isActive ? `Unpublish ${m.name}` : `Publish ${m.name}`} icon={m.isActive ? EyeOff : Eye} onClick={() => togglePublish(m)} />
      <IconBtn label={`Delete ${m.name}`} icon={Trash2} tone="danger" onClick={() => remove(m)} />
    </>
  );
  const photo = (m: Member, size: string) =>
    m.photoUrl ? <img src={m.photoUrl} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
      : <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-seda-forest font-bold text-white`}>{initials(m.name)}</span>;

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageTitle title="Board Members" description="Manage the board members shown on the About page of the website."
        actions={<>
          <a href={`${SITE_URL}/about#board`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[2.5rem] items-center gap-2 rounded-xl border border-seda-grey bg-white px-4 text-sm font-semibold text-seda-dark hover:bg-seda-off"><ExternalLink className="h-4 w-4" /> View on website</a>
          <BtnLink href="/board-members/new" icon={Plus}>Add Board Member</BtnLink>
        </>} />
      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search by name or position…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect label="Status" value={status} onChange={setStatus} className="sm:w-44" options={[{ value: "", label: "All Status" }, { value: "published", label: "Published" }, { value: "hidden", label: "Unpublished" }]} />
        <div role="group" aria-label="View" className="flex rounded-xl border border-seda-grey bg-white p-1">
          {([["cards", LayoutGrid, "Card view"], ["table", List, "Table view"]] as const).map(([v, Icon, l]) => (
            <button key={v} type="button" aria-pressed={view === v} aria-label={l} title={l} onClick={() => switchView(v)}
              className={`inline-flex h-8 w-9 items-center justify-center rounded-lg ${view === v ? "bg-seda-lime text-seda-dark" : "text-stone-600 hover:bg-seda-off"}`}><Icon className="h-4 w-4" /></button>
          ))}
        </div>
      </Toolbar>
      {filtered && all && <p className="mb-3 text-xs text-stone-500">Clear the search and filter to change the display order.</p>}

      {error ? <ErrorBlock message={error} onRetry={load} /> : !all ? <div className={card}><SkeletonRows /></div> : items.length === 0 ? (
        <div className={card}>
          <EmptyBlock icon={UsersRound} title={filtered ? "No matching board members" : "No board members yet"}
            message={filtered ? "Try another search or filter." : "Add SEDA's board members with their real names, positions and photos."}
            action={!filtered ? <BtnLink href="/board-members/new" icon={Plus}>Add Board Member</BtnLink> : undefined} />
        </div>
      ) : view === "cards" ? (
        <ul className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map((m, idx) => (
            <li key={m.id} className={`${card} flex flex-col items-center p-5 text-center`}>
              {photo(m, "h-24 w-24 text-xl")}
              <p className="mt-3 font-serif text-base font-bold text-seda-forest">{m.name}</p>
              <p className="text-sm text-stone-600">{m.role}</p>
              <div className="mt-2">{m.isActive ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Unpublished</Badge>}</div>
              {m.bio && <p className="mt-2 line-clamp-3 text-xs text-stone-500">{m.bio}</p>}
              <div className="mt-auto flex flex-wrap justify-center pt-3">{actions(m, idx)}</div>
            </li>
          ))}
        </ul>
      ) : (
        <TableCard>
          <table className="w-full min-w-[720px]">
            <thead><tr><th className={th}>Order</th><th className={th}>Name</th><th className={th}>Position</th><th className={th}>Status</th><th className={`${th} text-right`}>Actions</th></tr></thead>
            <tbody>
              {items.map((m, idx) => (
                <tr key={m.id} className={tr}>
                  <td className={`${td} w-16 text-stone-500`}>{m.displayOrder}</td>
                  <td className={td}><div className="flex items-center gap-3">{photo(m, "h-10 w-10 text-xs")}<span className="font-semibold">{m.name}</span></div></td>
                  <td className={td}>{m.role}</td>
                  <td className={td}>{m.isActive ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Unpublished</Badge>}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>{actions(m, idx)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}
    </div>
  );
}
