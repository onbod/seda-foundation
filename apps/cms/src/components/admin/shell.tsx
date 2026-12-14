"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, FileText, Newspaper, FolderKanban, MapPin, Handshake,
  Megaphone, CreditCard, BarChart3, Image, Users, Settings, ScrollText,
  Mail, LogOut, Menu, X, TrendingUp, Heart, MessageSquare, HandHeart,
} from "lucide-react";
import { authApi } from "@/lib/admin-api";
import type { UserDto } from "@dbc/types";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/stories", label: "Stories", icon: FileText },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/programs", label: "Programmes", icon: FolderKanban },
  { href: "/communities", label: "Communities", icon: MapPin },
  { href: "/partners", label: "Partners", icon: Handshake },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/donations", label: "Donations", icon: CreditCard },
  { href: "/pledges", label: "Pledges", icon: HandHeart },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/impact-metrics", label: "Impact Metrics", icon: TrendingUp },
  { href: "/media", label: "Media", icon: Image },
  { href: "/comments", label: "Comments", icon: MessageSquare },
  { href: "/contact", label: "Messages", icon: Mail },
  { href: "/users", label: "Users", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/audit-logs", label: "Audit Logs", icon: ScrollText },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserDto | null>(null);
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    authApi.me()
      .then(setUser)
      .catch(() => router.replace("/login"))
      .finally(() => setChecked(true));
  }, [router]);

  async function logout() {
    await authApi.logout().catch(() => {});
    router.replace("/login");
  }

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-stone-500">Loading…</p>
      </div>
    );
  }
  if (!user) return null;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-dbc-green-800 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dbc-gold-500/20 text-dbc-gold-300">
          <Heart className="h-4 w-4" fill="currentColor" />
        </span>
        <span className="font-serif font-bold text-white">SEDA Admin</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-dbc-green-800 text-white"
                      : "text-dbc-earth-200 hover:bg-dbc-green-900 hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-dbc-green-800 p-4">
        <p className="truncate text-sm font-medium text-white">{user.name}</p>
        <p className="truncate text-xs text-dbc-earth-300">{user.email}</p>
        <button
          onClick={logout}
          className="mt-3 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-dbc-earth-200 hover:bg-dbc-green-900 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-dbc-green-950 lg:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-dbc-green-950">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 sm:px-6">
          <button
            className="rounded-md p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-stone-800">{user.name}</p>
              <p className="text-xs text-stone-500">{user.roles.join(", ")}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-dbc-green-100 text-sm font-bold text-dbc-green-800">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
