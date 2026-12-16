"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Images, FolderOpen, Upload, LayoutGrid, List, Pencil, Trash2, Eye, EyeOff, Plus, FolderInput, ExternalLink, X, ImagePlus,
} from "lucide-react";
import { galleryAlbumsApi, galleryPhotosApi, mediaApi } from "@/lib/admin-api";
import { SITE_URL } from "@/lib/site";
import {
  PageTitle, Btn, IconBtn, PillTabs, Toolbar, SearchBox, FilterSelect, TableCard, th, td, tr, Checkbox, BulkBar, Badge,
  EmptyBlock, ErrorBlock, SkeletonRows, Modal, FormField, inputClass, card, useConfirm, useToast, errorText,
} from "@/components/admin/kit";

type Photo = { id: string; imageUrl: string; alt: string; caption: string | null; category: string; isActive: boolean; displayOrder: number; width: number | null; height: number | null };
type Album = Awaited<ReturnType<typeof galleryAlbumsApi.list>>[number];
type Tab = "media" | "albums" | "upload";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 10 * 1024 * 1024;

async function fetchAllPhotos(): Promise<Photo[]> {
  const out: Photo[] = [];
  for (let p = 1; p <= 50; p++) {
    const r = await galleryPhotosApi.list({ page: p, pageSize: 200 });
    out.push(...r.items);
    if (p >= r.totalPages) break;
  }
  return out;
}

export default function GalleryPage() {
  const [tab, setTab] = useState<Tab>("media");
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [albums, setAlbums] = useState<Album[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    Promise.all([fetchAllPhotos(), galleryAlbumsApi.list()])
      .then(([p, a]) => { setPhotos(p); setAlbums(a); })
      .catch((e) => setError(errorText(e, "The gallery couldn't be loaded.")));
  }, []);
  useEffect(load, [load]);
  // Dashboard quick action: /gallery?tab=upload opens the Upload tab.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "upload" || t === "albums") setTab(t);
  }, []);

  return (
    <div className="mx-auto max-w-[1500px]">
      <PageTitle title="Gallery" description="Manage the photos and albums shown on the website gallery."
        actions={<>
          <a href={`${SITE_URL}/gallery`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[2.5rem] items-center gap-2 rounded-xl border border-seda-grey bg-white px-4 text-sm font-semibold text-seda-dark hover:bg-seda-off"><ExternalLink className="h-4 w-4" /> View gallery</a>
          <Btn icon={Upload} onClick={() => setTab("upload")}>Upload Media</Btn>
        </>} />
      <PillTabs<Tab> label="Gallery sections" value={tab} onChange={setTab} tabs={[
        { value: "media", label: "All Media", count: photos?.length },
        { value: "albums", label: "Albums", count: albums?.length },
        { value: "upload", label: "Upload" },
      ]} />
      {error ? <ErrorBlock message={error} onRetry={load} /> : !photos || !albums ? <div className={card}><SkeletonRows rows={6} /></div> : (
        <>
          {tab === "media" && <AllMedia photos={photos} albums={albums} reload={load} onUpload={() => setTab("upload")} />}
          {tab === "albums" && <Albums albums={albums} reload={load} />}
          {tab === "upload" && <UploadPanel albums={albums} onDone={() => { load(); setTab("media"); }} />}
        </>
      )}
    </div>
  );
}

function AllMedia({ photos, albums, reload, onUpload }: { photos: Photo[]; albums: Album[]; reload: () => void; onUpload: () => void }) {
  const confirm = useConfirm();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [album, setAlbum] = useState("");
  const [status, setStatus] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Photo | null>(null);
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return photos.filter((p) => (!album || p.category === album) && (!status || (status === "published" ? p.isActive : !p.isActive))
      && (!q || p.alt.toLowerCase().includes(q) || (p.caption ?? "").toLowerCase().includes(q)));
  }, [photos, search, album, status]);
  useEffect(() => setSelected(new Set()), [search, album, status]);
  const filtered = !!(search.trim() || album || status);

  async function run(ids: string[], fn: (id: string) => Promise<unknown>, done: string) {
    setBusy(true);
    const r = await Promise.allSettled(ids.map(fn));
    setBusy(false);
    const failed = r.filter((x) => x.status === "rejected").length;
    if (failed) toast("error", `${failed} of ${ids.length} couldn't be updated.`); else toast("success", done);
    setSelected(new Set());
    reload();
  }
  async function del(ids: string[]) {
    if (!(await confirm({ title: ids.length === 1 ? "Delete photo?" : `Delete ${ids.length} photos?`, message: "They will be removed from the website gallery. The image files stay in the media library.", confirmLabel: "Delete", danger: true }))) return;
    run(ids, (id) => galleryPhotosApi.remove(id), ids.length === 1 ? "Photo deleted." : "Photos deleted.");
  }
  const toggle = (id: string, v: boolean) => setSelected((p) => { const n = new Set(p); v ? n.add(id) : n.delete(id); return n; });
  const allChecked = items.length > 0 && items.every((p) => selected.has(p.id));

  return (
    <>
      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search by description or caption…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect label="Album" value={album} onChange={setAlbum} className="sm:w-44" options={[{ value: "", label: "All Albums" }, ...albums.map((a) => ({ value: a.name, label: a.name }))]} />
        <FilterSelect label="Status" value={status} onChange={setStatus} className="sm:w-40" options={[{ value: "", label: "All Status" }, { value: "published", label: "Published" }, { value: "hidden", label: "Hidden" }]} />
        <div role="group" aria-label="View" className="flex rounded-xl border border-seda-grey bg-white p-1">
          {([["grid", LayoutGrid, "Grid view"], ["list", List, "List view"]] as const).map(([v, Icon, l]) => (
            <button key={v} type="button" aria-pressed={view === v} aria-label={l} title={l} onClick={() => setView(v)}
              className={`inline-flex h-8 w-9 items-center justify-center rounded-lg ${view === v ? "bg-seda-lime text-seda-dark" : "text-stone-600 hover:bg-seda-off"}`}><Icon className="h-4 w-4" /></button>
          ))}
        </div>
      </Toolbar>
      {items.length > 0 && (
        <label className="mb-3 flex w-fit items-center gap-2 text-sm text-stone-600">
          <Checkbox label="Select all shown photos" checked={allChecked} indeterminate={!allChecked && items.some((p) => selected.has(p.id))} onChange={(v) => setSelected(v ? new Set(items.map((p) => p.id)) : new Set())} />
          Select all ({items.length})
        </label>
      )}
      <BulkBar count={selected.size} onClear={() => setSelected(new Set())}>
        <Btn size="sm" variant="secondary" icon={FolderInput} loading={busy} onClick={() => setMoving(true)}>Move to album</Btn>
        <Btn size="sm" variant="secondary" icon={Eye} loading={busy} onClick={() => run([...selected], (id) => galleryPhotosApi.update(id, { isActive: true }), "Photos published.")}>Publish</Btn>
        <Btn size="sm" variant="secondary" icon={EyeOff} loading={busy} onClick={() => run([...selected], (id) => galleryPhotosApi.update(id, { isActive: false }), "Photos hidden.")}>Hide</Btn>
        <Btn size="sm" variant="danger" icon={Trash2} loading={busy} onClick={() => del([...selected])}>Delete</Btn>
      </BulkBar>

      {items.length === 0 ? (
        <div className={card}>
          <EmptyBlock icon={Images} title={filtered ? "No matching photos" : "No photos yet"} message={filtered ? "Try another search or filter." : "Upload SEDA's photos to show them in the website gallery."}
            action={!filtered ? <Btn icon={Upload} onClick={onUpload}>Upload Media</Btn> : undefined} />
        </div>
      ) : view === "grid" ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {items.map((p) => (
            <li key={p.id} className={`${card} group relative overflow-hidden ${selected.has(p.id) ? "ring-2 ring-seda-green" : ""}`}>
              <div className="relative aspect-[4/3] bg-seda-off">
                <img src={p.imageUrl} alt={p.alt} loading="lazy" className={`h-full w-full object-cover ${p.isActive ? "" : "opacity-50"}`} />
                <span className="absolute left-2 top-2 rounded-md bg-white/90 p-1"><Checkbox label={`Select ${p.alt}`} checked={selected.has(p.id)} onChange={(v) => toggle(p.id, v)} /></span>
                {!p.isActive && <span className="absolute right-2 top-2"><Badge tone="grey">Hidden</Badge></span>}
              </div>
              <div className="p-2.5">
                <p className="truncate text-sm font-medium text-seda-dark" title={p.alt}>{p.caption || p.alt}</p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <Badge tone="lime">{p.category}</Badge>
                  <span className="flex">
                    <IconBtn label={`Edit ${p.alt}`} icon={Pencil} onClick={() => setEditing(p)} />
                    <IconBtn label={`Delete ${p.alt}`} icon={Trash2} tone="danger" onClick={() => del([p.id])} />
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <TableCard>
          <table className="w-full min-w-[760px]">
            <thead><tr><th className={`${th} w-10`} /><th className={th}>Photo</th><th className={th}>Album</th><th className={th}>Status</th><th className={th}>Size</th><th className={`${th} text-right`}>Actions</th></tr></thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className={tr}>
                  <td className={td}><Checkbox label={`Select ${p.alt}`} checked={selected.has(p.id)} onChange={(v) => toggle(p.id, v)} /></td>
                  <td className={td}><div className="flex items-center gap-3"><img src={p.imageUrl} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-lg object-cover" /><div className="min-w-0"><p className="line-clamp-1 font-medium">{p.caption || p.alt}</p><p className="line-clamp-1 text-xs text-stone-500">{p.alt}</p></div></div></td>
                  <td className={td}><Badge tone="lime">{p.category}</Badge></td>
                  <td className={td}>{p.isActive ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Hidden</Badge>}</td>
                  <td className={`${td} whitespace-nowrap text-stone-500`}>{p.width && p.height ? `${p.width} × ${p.height}` : "—"}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <IconBtn label={`Edit ${p.alt}`} icon={Pencil} onClick={() => setEditing(p)} />
                    <IconBtn label={p.isActive ? `Hide ${p.alt}` : `Publish ${p.alt}`} icon={p.isActive ? EyeOff : Eye} onClick={() => run([p.id], (id) => galleryPhotosApi.update(id, { isActive: !p.isActive }), p.isActive ? "Photo hidden." : "Photo published.")} />
                    <IconBtn label={`Delete ${p.alt}`} icon={Trash2} tone="danger" onClick={() => del([p.id])} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableCard>
      )}
      {editing && <PhotoEdit photo={editing} albums={albums} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {moving && <MoveDialog albums={albums} count={selected.size} onClose={() => setMoving(false)}
        onMove={(name) => { setMoving(false); run([...selected], (id) => galleryPhotosApi.update(id, { category: name }), `Moved to ${name}.`); }} />}
    </>
  );
}

function PhotoEdit({ photo, albums, onClose, onSaved }: { photo: Photo; albums: Album[]; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [alt, setAlt] = useState(photo.alt);
  const [caption, setCaption] = useState(photo.caption ?? "");
  const [category, setCategory] = useState(photo.category);
  const [active, setActive] = useState(photo.isActive);
  const [order, setOrder] = useState(String(photo.displayOrder));
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!alt.trim()) return setErr("Describe the photo for people using screen readers.");
    const o = Number(order);
    if (!Number.isInteger(o) || o < 0) return setErr("Display order must be a whole number, 0 or more.");
    setSaving(true);
    try {
      await galleryPhotosApi.update(photo.id, { alt: alt.trim(), caption: caption.trim() || null, category, isActive: active, displayOrder: o });
      toast("success", "Photo updated.");
      onSaved();
    } catch (e2) {
      setErr(errorText(e2));
      setSaving(false);
    }
  }
  return (
    <Modal open onClose={onClose} title="Edit photo" size="lg"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="photo-form" loading={saving}>Save Changes</Btn></>}>
      <form id="photo-form" onSubmit={save} className="grid gap-4 sm:grid-cols-[14rem_1fr]" noValidate>
        <img src={photo.imageUrl} alt="" className="w-full rounded-xl object-cover" />
        <div className="space-y-4">
          <FormField label="Description (alt text)" required hint="What the photo shows, for screen readers.">{(id) => <input id={id} value={alt} maxLength={500} onChange={(e) => setAlt(e.target.value)} className={inputClass} />}</FormField>
          <FormField label="Caption">{(id) => <textarea id={id} rows={2} value={caption} maxLength={1000} onChange={(e) => setCaption(e.target.value)} className={inputClass} />}</FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Album">{(id) => <select id={id} value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>{albums.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select>}</FormField>
            <FormField label="Display order">{(id) => <input id={id} type="number" min="0" value={order} onChange={(e) => setOrder(e.target.value)} className={inputClass} />}</FormField>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-seda-green" /> Show on the website</label>
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        </div>
      </form>
    </Modal>
  );
}

function MoveDialog({ albums, count, onClose, onMove }: { albums: Album[]; count: number; onClose: () => void; onMove: (name: string) => void }) {
  const [name, setName] = useState(albums[0]?.name ?? "");
  return (
    <Modal open onClose={onClose} title={`Move ${count} ${count === 1 ? "photo" : "photos"}`} size="sm"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn disabled={!name} onClick={() => onMove(name)}>Move</Btn></>}>
      <FormField label="Album">{(id) => <select id={id} value={name} onChange={(e) => setName(e.target.value)} className={inputClass}>{albums.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select>}</FormField>
    </Modal>
  );
}

function Albums({ albums, reload }: { albums: Album[]; reload: () => void }) {
  const toast = useToast();
  const [editing, setEditing] = useState<Album | "new" | null>(null);
  const [deleting, setDeleting] = useState<Album | null>(null);
  const confirm = useConfirm();

  async function removeEmpty(a: Album) {
    if (!(await confirm({ title: "Delete album?", message: `The album "${a.name}" will be deleted.`, confirmLabel: "Delete", danger: true }))) return;
    try { await galleryAlbumsApi.remove(a.id); toast("success", "Album deleted."); reload(); } catch (e) { toast("error", errorText(e)); }
  }
  return (
    <>
      <div className="mb-4 flex justify-end"><Btn icon={Plus} onClick={() => setEditing("new")}>New Album</Btn></div>
      {albums.length === 0 ? <div className={card}><EmptyBlock icon={FolderOpen} title="No albums yet" message="Albums group photos on the website gallery." /></div> : (
        <ul className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {albums.map((a) => (
            <li key={a.id} className={`${card} overflow-hidden`}>
              <div className="aspect-[16/9] bg-seda-off">
                {a.coverUrl ? <img src={a.coverUrl} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-stone-400"><FolderOpen className="h-8 w-8" /></span>}
              </div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="font-serif text-base font-bold text-seda-forest">{a.name}</p>
                  <p className="text-sm text-stone-600">{a.photoCount} {a.photoCount === 1 ? "photo" : "photos"} · order {a.displayOrder}</p>
                  {a.description && <p className="mt-1 line-clamp-2 text-xs text-stone-500">{a.description}</p>}
                </div>
                <span className="flex shrink-0">
                  <IconBtn label={`Edit album ${a.name}`} icon={Pencil} onClick={() => setEditing(a)} />
                  <IconBtn label={`Delete album ${a.name}`} icon={Trash2} tone="danger" onClick={() => (a.photoCount > 0 ? setDeleting(a) : removeEmpty(a))} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <AlbumForm album={editing === "new" ? null : editing} nextOrder={Math.max(0, ...albums.map((a) => a.displayOrder)) + 1} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {deleting && <DeleteAlbum album={deleting} others={albums.filter((a) => a.id !== deleting.id)} onClose={() => setDeleting(null)} onDone={() => { setDeleting(null); reload(); }} />}
    </>
  );
}

function AlbumForm({ album, nextOrder, onClose, onSaved }: { album: Album | null; nextOrder: number; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [name, setName] = useState(album?.name ?? "");
  const [description, setDescription] = useState(album?.description ?? "");
  const [order, setOrder] = useState(String(album?.displayOrder ?? nextOrder));
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setErr("Enter an album name.");
    const o = Number(order);
    if (!Number.isInteger(o) || o < 0) return setErr("Display order must be a whole number, 0 or more.");
    setSaving(true);
    try {
      const data = { name: name.trim(), description: description.trim() || null, displayOrder: o };
      if (album) await galleryAlbumsApi.update(album.id, data); else await galleryAlbumsApi.create(data);
      toast("success", album ? "Album updated." : "Album created.");
      onSaved();
    } catch (e2) {
      setErr(errorText(e2));
      setSaving(false);
    }
  }
  return (
    <Modal open onClose={onClose} title={album ? `Edit album: ${album.name}` : "New Album"}
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="album-form" loading={saving}>{album ? "Save Changes" : "Create Album"}</Btn></>}>
      <form id="album-form" onSubmit={save} className="space-y-4" noValidate>
        <FormField label="Name" required hint={album && album.photoCount > 0 ? "Renaming keeps all its photos in the album." : "Shown as a filter on the website gallery."}>{(id) => <input id={id} value={name} maxLength={50} onChange={(e) => setName(e.target.value)} className={inputClass} />}</FormField>
        <FormField label="Description">{(id) => <textarea id={id} rows={2} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />}</FormField>
        <FormField label="Display order" hint="Lower numbers appear first.">{(id) => <input id={id} type="number" min="0" value={order} onChange={(e) => setOrder(e.target.value)} className={inputClass} />}</FormField>
        {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      </form>
    </Modal>
  );
}

function DeleteAlbum({ album, others, onClose, onDone }: { album: Album; others: Album[]; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [target, setTarget] = useState(others[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    try { await galleryAlbumsApi.remove(album.id, target); toast("success", "Album deleted and its photos moved."); onDone(); }
    catch (e) { toast("error", errorText(e)); setBusy(false); }
  }
  return (
    <Modal open onClose={onClose} title={`Delete album: ${album.name}`} size="sm"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn variant="danger" loading={busy} disabled={!target} onClick={go}>Move photos and delete</Btn></>}>
      {others.length === 0 ? <p className="text-sm text-stone-700">This album has photos and there is no other album to move them to. Create another album first.</p> : (
        <div className="space-y-3">
          <p className="text-sm text-stone-700">&ldquo;{album.name}&rdquo; has {album.photoCount} {album.photoCount === 1 ? "photo" : "photos"}. Choose an album to move them to.</p>
          <FormField label="Move photos to">{(id) => <select id={id} value={target} onChange={(e) => setTarget(e.target.value)} className={inputClass}>{others.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>}</FormField>
        </div>
      )}
    </Modal>
  );
}

type Pending = { key: string; file: File; preview: string; alt: string; caption: string; error?: string; state: "ready" | "uploading" | "done" | "failed" };

function UploadPanel({ albums, onDone }: { albums: Album[]; onDone: () => void }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Pending[]>([]);
  const [album, setAlbum] = useState(albums[0]?.name ?? "");
  const [publish, setPublish] = useState(true);
  const [rejected, setRejected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  function add(list: FileList | null) {
    if (!list) return;
    const bad: string[] = [];
    const ok: Pending[] = [];
    for (const file of Array.from(list)) {
      if (!TYPES.includes(file.type)) bad.push(`${file.name}: not a JPG, PNG, WebP or GIF image.`);
      else if (file.size > MAX_BYTES) bad.push(`${file.name}: larger than 10 MB.`);
      else ok.push({ key: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file), alt: "", caption: "", state: "ready" });
    }
    setRejected(bad);
    setFiles((p) => [...p, ...ok]);
    if (input.current) input.current.value = "";
  }
  const patch = (key: string, ch: Partial<Pending>) => setFiles((p) => p.map((f) => (f.key === key ? { ...f, ...ch } : f)));

  async function uploadAll() {
    const todo = files.filter((f) => f.state !== "done");
    let missing = false;
    for (const f of todo) if (!f.alt.trim()) { patch(f.key, { error: "Describe the photo." }); missing = true; }
    if (missing) return toast("error", "Every photo needs a description (alt text).");
    if (!album) return toast("error", "Choose an album, or create one first.");
    setBusy(true);
    let ok = 0;
    for (const f of todo) {
      patch(f.key, { state: "uploading", error: undefined });
      try {
        const m = await mediaApi.upload(f.file, { altText: f.alt.trim(), caption: f.caption.trim() || undefined });
        await galleryPhotosApi.create({ imageUrl: m.url, width: m.width ?? null, height: m.height ?? null, alt: f.alt.trim(), caption: f.caption.trim() || null, category: album, isActive: publish, displayOrder: 0 });
        patch(f.key, { state: "done" });
        ok++;
      } catch (e) {
        patch(f.key, { state: "failed", error: errorText(e, "Upload failed.") });
      }
    }
    setBusy(false);
    if (ok === todo.length) { toast("success", `${ok} ${ok === 1 ? "photo" : "photos"} added to ${album}.`); onDone(); }
    else toast("error", `${todo.length - ok} of ${todo.length} couldn't be uploaded. Check the messages below.`);
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        className={`${card} flex flex-col items-center border-2 border-dashed px-6 py-10 text-center ${drag ? "border-seda-green bg-emerald-50" : "border-seda-grey"}`}
      >
        <ImagePlus className="h-10 w-10 text-seda-green" strokeWidth={1.5} />
        <p className="mt-2 font-semibold text-seda-dark">Drag photos here, or</p>
        <Btn className="mt-3" icon={Upload} onClick={() => input.current?.click()}>Choose files</Btn>
        <p className="mt-2 text-xs text-stone-500">JPG, PNG, WebP or GIF, up to 10 MB each.</p>
        <input ref={input} type="file" multiple accept={TYPES.join(",")} className="hidden" onChange={(e) => add(e.target.files)} />
      </div>
      {rejected.length > 0 && <ul role="alert" className="list-disc rounded-xl bg-red-50 px-8 py-3 text-sm text-red-700">{rejected.map((r) => <li key={r}>{r}</li>)}</ul>}
      {files.length > 0 && (
        <section className={`${card} p-4`}>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <FormField label="Add to album">{(id) => <select id={id} value={album} onChange={(e) => setAlbum(e.target.value)} className={`${inputClass} w-56`}>{albums.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select>}</FormField>
            <label className="mb-2.5 flex items-center gap-2 text-sm"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="h-4 w-4 accent-seda-green" /> Publish on the website now</label>
          </div>
          <ul className="space-y-3">
            {files.map((f) => (
              <li key={f.key} className="grid gap-3 rounded-xl border border-seda-grey p-3 sm:grid-cols-[7rem_1fr_auto]">
                <img src={f.preview} alt="" className="h-24 w-full rounded-lg object-cover sm:w-28" />
                <div className="grid gap-2 md:grid-cols-2">
                  <FormField label="Description (alt text)" required error={f.error}>{(id) => <input id={id} value={f.alt} maxLength={500} disabled={f.state === "done" || busy} onChange={(e) => patch(f.key, { alt: e.target.value, error: undefined })} className={inputClass} />}</FormField>
                  <FormField label="Caption">{(id) => <input id={id} value={f.caption} maxLength={1000} disabled={f.state === "done" || busy} onChange={(e) => patch(f.key, { caption: e.target.value })} className={inputClass} />}</FormField>
                  <p className="text-xs text-stone-500 md:col-span-2">{f.file.name} · {(f.file.size / 1024 / 1024).toFixed(1)} MB{f.state === "uploading" ? " · uploading…" : f.state === "done" ? " · added" : ""}</p>
                </div>
                {f.state !== "done" && !busy && <IconBtn label={`Remove ${f.file.name}`} icon={X} onClick={() => { URL.revokeObjectURL(f.preview); setFiles((p) => p.filter((x) => x.key !== f.key)); }} />}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end gap-2">
            <Btn variant="secondary" disabled={busy} onClick={() => setFiles([])}>Clear</Btn>
            <Btn icon={Upload} loading={busy} onClick={uploadAll}>Upload {files.filter((f) => f.state !== "done").length} {files.length === 1 ? "photo" : "photos"}</Btn>
          </div>
        </section>
      )}
    </div>
  );
}
