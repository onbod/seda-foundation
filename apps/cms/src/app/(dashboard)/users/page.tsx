"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, KeyRound, History, UserCheck, UserX, ShieldCheck, UsersRound, Send, MailPlus, Copy } from "lucide-react";
import type { UserDto } from "@dbc/types";
import { auditApi, inviteApi, usersApi } from "@/lib/admin-api";
import { useAdminUser } from "@/components/admin/shell";
import {
  PageTitle, Btn, IconBtn, Toolbar, SearchBox, FilterSelect, PillTabs, TableCard, th, td, tr, Pagination,
  Badge, EmptyBlock, ErrorBlock, SkeletonRows, Modal, FormField, inputClass, useDebounced, useConfirm, useToast,
  errorText, fmtDate, type BadgeTone,
} from "@/components/admin/kit";

/** The CMS roles, what each may do (enforced by the API), and how they're shown. */
const ROLES: { value: string; label: string; tone: BadgeTone; can: string }[] = [
  { value: "SUPER_ADMIN", label: "Super Admin", tone: "violet", can: "Everything, including managing administrators and other Super Admins." },
  { value: "ADMIN", label: "Administrator", tone: "blue", can: "All content, messages, donations, pledges and settings. Can add and remove staff." },
  { value: "STAFF", label: "Staff", tone: "green", can: "News, board members, gallery, messages, donations, pledges and analytics. Can't see or add admins." },
];
const roleInfo = (r: string) => ROLES.find((x) => x.value === r) ?? { value: r, label: r, tone: "grey" as BadgeTone, can: "" };

type Tab = "all" | "active" | "inactive";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
}

export default function AdminsPage() {
  const me = useAdminUser();
  const confirm = useConfirm();
  const toast = useToast();
  const isSuper = !!me?.roles.includes("SUPER_ADMIN");

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [data, setData] = useState<{ items: UserDto[]; total: number; totalPages: number } | null>(null);
  const [counts, setCounts] = useState<{ all: number; active: number; inactive: number } | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<UserDto | "new" | null>(null);
  const [resetting, setResetting] = useState<UserDto | null>(null);
  const [activity, setActivity] = useState<UserDto | null>(null);

  const load = useCallback(() => {
    setError("");
    usersApi
      .list({ page, pageSize: 20, search: q || undefined, role: role || undefined, status: tab === "all" ? undefined : tab })
      .then(setData)
      .catch((e) => setError(errorText(e, "Administrators couldn't be loaded.")));
  }, [page, q, role, tab]);
  const loadCounts = useCallback(() => {
    Promise.all([usersApi.list({ pageSize: 1 }), usersApi.list({ pageSize: 1, status: "active" }), usersApi.list({ pageSize: 1, status: "inactive" })])
      .then(([a, b, c]) => setCounts({ all: a.total, active: b.total, inactive: c.total }))
      .catch(() => setCounts(null));
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadCounts(); }, [loadCounts]);
  // Dashboard quick action: /users?new=1 opens the Add Administrator dialog.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") {
      setEditing("new");
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);
  useEffect(() => { setPage(1); }, [q, role, tab]);
  const refresh = () => { load(); loadCounts(); };
  const [inviting, setInviting] = useState(false);
  // When email isn't set up, the invitation link to share by hand.
  const [shareLink, setShareLink] = useState<{ name: string; url: string } | null>(null);

  async function resend(u: UserDto) {
    try {
      const r = await inviteApi.resend(u.id);
      if (r.emailSent) toast("success", `A new invitation was emailed to ${u.email}.`);
      else if (r.inviteUrl) setShareLink({ name: u.name, url: r.inviteUrl });
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function toggleActive(u: UserDto) {
    const activate = !u.isActive;
    if (!activate && !(await confirm({ title: "Deactivate account?", message: `${u.name} won't be able to sign in until the account is activated again.`, confirmLabel: "Deactivate", danger: true }))) return;
    try {
      await usersApi.update(u.id, { isActive: activate });
      toast("success", activate ? `${u.name} can sign in again.` : `${u.name} has been deactivated.`);
      refresh();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function remove(u: UserDto) {
    if (!(await confirm({ title: "Delete administrator?", message: `${u.name}'s account will be permanently deleted. Their past changes stay in the activity log.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await usersApi.remove(u.id);
      toast("success", "Account deleted.");
      refresh();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  const items = data?.items ?? [];
  // A Super Admin manages every account; an Administrator only staff accounts.
  const canManage = (u: UserDto) => isSuper || u.roles.every((r) => r === "STAFF");

  return (
    <div className="max-w-[1400px]">
      <PageTitle
        title="Administrators"
        description="Manage CMS administrators, roles and access permissions."
        crumbs={[{ label: "Admins" }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Btn icon={MailPlus} onClick={() => setInviting(true)}>Invite by email</Btn>
            <Btn variant="secondary" icon={Plus} onClick={() => setEditing("new")}>Add with password</Btn>
          </div>
        }
      />

      <PillTabs<Tab>
        label="Account status"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "all", label: "All Users", count: counts?.all },
          { value: "active", label: "Active", count: counts?.active },
          { value: "inactive", label: "Inactive", count: counts?.inactive },
        ]}
      />
      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search by name or email…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect label="Role" value={role} onChange={setRole} className="sm:w-48" options={[{ value: "", label: "All Roles" }, ...ROLES.map((r) => ({ value: r.value, label: r.label }))]} />
      </Toolbar>

      {error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : (
        <TableCard footer={data && <Pagination page={page} totalPages={data.totalPages} total={data.total} onPage={setPage} noun="accounts" />}>
          {!data ? (
            <SkeletonRows />
          ) : items.length === 0 ? (
            <EmptyBlock icon={UsersRound} title="No matching accounts" message="Try another search or filter." />
          ) : (
            <table className="w-full min-w-[820px]">
              <thead>
                <tr>
                  <th className={th}>Name</th>
                  <th className={th}>Email Address</th>
                  <th className={th}>Role</th>
                  <th className={th}>Status</th>
                  <th className={th}>Last Login</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => {
                  const self = u.id === me?.id;
                  const manage = canManage(u);
                  return (
                    <tr key={u.id} className={tr}>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-seda-forest text-xs font-bold text-white">{initials(u.name)}</span>
                          <span className="font-semibold">{u.name}{self && <span className="ml-1.5 text-xs font-normal text-stone-500">(you)</span>}</span>
                        </div>
                      </td>
                      <td className={`${td} break-all`}>{u.email}</td>
                      <td className={td}>
                        <div className="flex flex-wrap gap-1">{u.roles.map((r) => <Badge key={r} tone={roleInfo(r).tone}>{roleInfo(r).label}</Badge>)}</div>
                      </td>
                      <td className={td}>{u.invitePending ? <Badge tone="amber">Invitation pending</Badge> : u.isActive ? <Badge tone="green">Active</Badge> : <Badge tone="grey">Inactive</Badge>}</td>
                      <td className={`${td} whitespace-nowrap`}>{u.lastLoginAt ? fmtDate(u.lastLoginAt, true) : "Never"}</td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        {u.invitePending && manage && <IconBtn label={`Resend invitation to ${u.name}`} icon={Send} onClick={() => resend(u)} />}
                        <IconBtn label={`Edit ${u.name}`} icon={Pencil} disabled={!manage} onClick={() => setEditing(u)} />
                        <IconBtn label={`Reset password for ${u.name}`} icon={KeyRound} disabled={!manage} onClick={() => setResetting(u)} />
                        <IconBtn label={`View activity for ${u.name}`} icon={History} onClick={() => setActivity(u)} />
                        <IconBtn
                          label={u.isActive ? `Deactivate ${u.name}` : `Activate ${u.name}`}
                          icon={u.isActive ? UserX : UserCheck}
                          disabled={!manage || self}
                          onClick={() => toggleActive(u)}
                        />
                        {manage && <IconBtn label={`Delete ${u.name}`} icon={Trash2} tone="danger" disabled={self} onClick={() => remove(u)} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </TableCard>
      )}

      <section className="mt-6 rounded-2xl border border-seda-grey bg-white p-5" aria-labelledby="roles-title">
        <h2 id="roles-title" className="flex items-center gap-2 font-serif text-lg font-bold text-seda-forest"><ShieldCheck className="h-5 w-5" /> Roles and permissions</h2>
        <p className="mt-1 text-sm text-stone-600">Permissions are checked by the server on every request, not just hidden in the menu.</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.value} className="rounded-xl bg-seda-off p-3">
              <dt><Badge tone={r.tone}>{r.label}</Badge></dt>
              <dd className="mt-1.5 text-sm text-stone-700">{r.can}</dd>
            </div>
          ))}
        </dl>
      </section>

      {editing && (
        <AdminForm
          user={editing === "new" ? null : editing}
          isSuper={isSuper}
          isSelf={editing !== "new" && editing.id === me?.id}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}
      {resetting && <ResetPassword user={resetting} onClose={() => setResetting(null)} />}
      {inviting && (
        <InviteForm
          isSuper={isSuper}
          onClose={() => setInviting(false)}
          onInvited={(name, email, url) => {
            setInviting(false);
            refresh();
            if (url) setShareLink({ name, url });
            else toast("success", `Invitation sent to ${email}.`);
          }}
        />
      )}
      {shareLink && <ShareInvite {...shareLink} onClose={() => setShareLink(null)} />}
      {activity && <Activity user={activity} onClose={() => setActivity(null)} />}
    </div>
  );
}

function AdminForm({ user, isSuper, isSelf, onClose, onSaved }: { user: UserDto | null; isSuper: boolean; isSelf: boolean; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState<string[]>([["SUPER_ADMIN", "ADMIN", "STAFF"].find((r) => user?.roles.includes(r as never)) ?? "STAFF"]);
  const [active, setActive] = useState(user?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Enter a name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter a valid email address.";
    if (!user && password.length < 8) errs.password = "Use at least 8 characters.";
    if (roles.length === 0) errs.roles = "Choose a role.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      if (user) await usersApi.update(user.id, { name: name.trim(), email: email.trim(), roles, isActive: active });
      else await usersApi.create({ name: name.trim(), email: email.trim(), password, roles, isActive: active });
      toast("success", user ? "Administrator updated." : "Administrator added.");
      onSaved();
    } catch (err) {
      setErrors({ form: errorText(err) });
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={user ? `Edit ${user.name}` : "Add Administrator"}
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="admin-form" loading={saving}>{user ? "Save Changes" : "Add Administrator"}</Btn></>}
    >
      <form id="admin-form" onSubmit={save} className="space-y-4" noValidate>
        <FormField label="Full name" required error={errors.name}>{(id) => <input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={200} className={inputClass} />}</FormField>
        <FormField label="Email address" required error={errors.email}>{(id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoComplete="off" />}</FormField>
        {!user && (
          <FormField label="Temporary password" required error={errors.password} hint="At least 8 characters. Share it securely; they can change it from My Account.">
            {(id) => <input id={id} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} autoComplete="new-password" />}
          </FormField>
        )}
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-seda-dark">Role <span className="text-red-600">*</span></legend>
          <div className="space-y-2">
            {ROLES.map((r) => {
              const locked = r.value !== "STAFF" && !isSuper;
              return (
                <label key={r.value} className={`flex items-start gap-3 rounded-xl border border-seda-grey p-3 ${locked ? "opacity-50" : "cursor-pointer hover:bg-seda-off"}`}>
                  <input
                    type="radio"
                    name="role"
                    className="mt-0.5 h-4 w-4 accent-seda-green"
                    disabled={locked}
                    checked={roles.includes(r.value)}
                    onChange={() => setRoles([r.value])}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-seda-dark">{r.label}</span>
                    <span className="block text-xs text-stone-600">{locked ? "Only a Super Admin can give this role." : r.can}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.roles && <p className="mt-1 text-xs text-red-700">{errors.roles}</p>}
        </fieldset>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-seda-green" checked={active} disabled={isSelf} onChange={(e) => setActive(e.target.checked)} />
          Account is active (can sign in)
        </label>
        {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</p>}
      </form>
    </Modal>
  );
}

function ResetPassword({ user, onClose }: { user: UserDto; onClose: () => void }) {
  const toast = useToast();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("Use at least 8 characters.");
    if (pw !== pw2) return setErr("The passwords don't match.");
    setSaving(true);
    try {
      await usersApi.setPassword(user.id, pw);
      toast("success", `New password set for ${user.name}.`);
      onClose();
    } catch (e2) {
      setErr(errorText(e2));
      setSaving(false);
    }
  }
  return (
    <Modal open onClose={onClose} title={`Reset password: ${user.name}`} size="sm"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="pw-form" loading={saving}>Set Password</Btn></>}>
      <form id="pw-form" onSubmit={save} className="space-y-4" noValidate>
        <p className="text-sm text-stone-600">Set a new temporary password and share it with them securely. This also unlocks the account if it was locked after failed sign-ins.</p>
        <FormField label="New password" required>{(id) => <input id={id} type="password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputClass} autoComplete="new-password" />}</FormField>
        <FormField label="Confirm password" required error={err}>{(id) => <input id={id} type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} className={inputClass} autoComplete="new-password" />}</FormField>
      </form>
    </Modal>
  );
}

function Activity({ user, onClose }: { user: UserDto; onClose: () => void }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    auditApi.list({ userId: user.id, pageSize: 30 }).then((r) => setRows(r.items)).catch((e) => setError(errorText(e)));
  }, [user.id]);
  return (
    <Modal open onClose={onClose} title={`Activity: ${user.name}`} size="lg">
      {error ? (
        <ErrorBlock message={error} />
      ) : !rows ? (
        <SkeletonRows rows={4} />
      ) : rows.length === 0 ? (
        <EmptyBlock icon={History} title="No recorded activity" message="Changes this person makes in the CMS will appear here." />
      ) : (
        <ul className="divide-y divide-seda-grey">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
              <span className="font-medium text-seda-dark">{String(r.action).replace(/[._]/g, " ")}</span>
              <span className="text-xs text-stone-500">{fmtDate(r.createdAt, true)}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/** Invite someone by email: they get a link to accept and create their own password. */
function InviteForm({ isSuper, onClose, onInvited }: { isSuper: boolean; onClose: () => void; onInvited: (name: string, email: string, inviteUrl?: string) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STAFF");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Enter their name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter a valid email address.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const r = await inviteApi.invite({ name: name.trim(), email: email.trim(), role });
      onInvited(r.user.name, r.user.email, r.emailSent ? undefined : r.inviteUrl);
    } catch (err) {
      setErrors({ form: errorText(err, "The invitation couldn't be sent.") });
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="Invite by email"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="invite-form" icon={Send} loading={saving}>Send invitation</Btn></>}>
      <form id="invite-form" onSubmit={submit} className="space-y-4" noValidate>
        <p className="rounded-xl bg-seda-off px-3.5 py-2.5 text-sm text-stone-600">
          They&rsquo;ll get an email from info@sedaafricafoundation.org with a link to accept and create their own password. The link works for 7 days.
        </p>
        <FormField label="Full name" required error={errors.name}>{(id) => <input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={200} className={inputClass} />}</FormField>
        <FormField label="Email address" required error={errors.email}>{(id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoComplete="off" />}</FormField>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-seda-dark">Role <span className="text-red-600">*</span></legend>
          <div className="space-y-2">
            {ROLES.map((r) => {
              const locked = r.value !== "STAFF" && !isSuper;
              return (
                <label key={r.value} className={`flex items-start gap-3 rounded-xl border border-seda-grey p-3 ${locked ? "opacity-50" : "cursor-pointer hover:bg-seda-off"}`}>
                  <input type="radio" name="invite-role" className="mt-0.5 h-4 w-4 accent-seda-green" disabled={locked} checked={role === r.value} onChange={() => setRole(r.value)} />
                  <span>
                    <span className="block text-sm font-semibold text-seda-dark">{r.label}</span>
                    <span className="block text-xs text-stone-600">{locked ? "Only a Super Admin can give this role." : r.can}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</p>}
      </form>
    </Modal>
  );
}

/** Shown when email isn't set up: the invitation link to send them another way. */
function ShareInvite({ name, url, onClose }: { name: string; url: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Modal open onClose={onClose} title="Share the invitation link" size="md"
      footer={<Btn onClick={onClose}>Done</Btn>}>
      <div className="space-y-3 text-sm text-stone-700">
        <p>Email sending isn&rsquo;t set up yet, so the invitation for <strong>{name}</strong> wasn&rsquo;t emailed. Send them this link another way (for example WhatsApp). It works once, for 7 days.</p>
        <div className="flex items-center gap-2">
          <input readOnly value={url} className={`${inputClass} font-mono text-xs`} onFocus={(e) => e.currentTarget.select()} aria-label="Invitation link" />
          <Btn variant="secondary" icon={Copy} onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}>{copied ? "Copied" : "Copy"}</Btn>
        </div>
      </div>
    </Modal>
  );
}
