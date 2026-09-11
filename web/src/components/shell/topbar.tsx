"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Search, Plus, Building2, Users, Check, LogOut, RotateCcw } from "lucide-react";
import { Avatar } from "@/components/ui";
import { MobileNav } from "@/components/shell/mobile-nav";
import { useStore } from "@/lib/store";
import { useAuthUser } from "@/lib/auth-context";
import { isSupabaseConfigured } from "@/lib/config";
import { cn } from "@/lib/utils";

/** Close a popover when clicking outside of it. */
function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOutside]);
  return ref;
}

export function Topbar() {
  const router = useRouter();
  const store = useStore();
  const authUser = useAuthUser();
  const { leads, properties, notifications, markAllRead, openModal, resetDemo } = store;

  const signOut = () => {
    if (isSupabaseConfigured) window.location.assign("/auth/signout");
    else setUserOpen(false);
  };

  const [q, setQ] = useState("");
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const searchRef = useClickOutside<HTMLDivElement>(() => setQ(""));
  const bellRef = useClickOutside<HTMLDivElement>(() => setBellOpen(false));
  const userRef = useClickOutside<HTMLDivElement>(() => setUserOpen(false));

  const unread = notifications.filter((n) => !n.read).length;

  const ql = q.trim().toLowerCase();
  const leadHits = ql
    ? leads.filter(
        (l) =>
          l.name.toLowerCase().includes(ql) ||
          (l.company ?? "").toLowerCase().includes(ql) ||
          l.preferredLocation.toLowerCase().includes(ql) ||
          l.email.toLowerCase().includes(ql)
      ).slice(0, 4)
    : [];
  const propHits = ql
    ? properties.filter(
        (p) =>
          p.name.toLowerCase().includes(ql) ||
          p.sector.toLowerCase().includes(ql) ||
          p.city.toLowerCase().includes(ql)
      ).slice(0, 4)
    : [];
  const hasHits = leadHits.length + propHits.length > 0;

  const go = (path: string) => {
    setQ("");
    router.push(path);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:px-8">
      <MobileNav />

      {/* Search */}
      <div ref={searchRef} className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search enquiries, spaces, locations…"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        {ql && (
          <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            {!hasHits && (
              <p className="px-4 py-6 text-center text-sm text-slate-400">
                No matches for “{q}”
              </p>
            )}
            {leadHits.length > 0 && (
              <div className="border-b border-slate-100 py-1.5">
                <p className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Leads
                </p>
                {leadHits.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => go("/leads")}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-50"
                  >
                    <Users className="h-4 w-4 text-slate-400" />
                    <span className="flex-1 truncate text-sm text-slate-700">
                      {l.name}
                    </span>
                    <span className="text-xs text-slate-400">{l.preferredLocation}</span>
                  </button>
                ))}
              </div>
            )}
            {propHits.length > 0 && (
              <div className="py-1.5">
                <p className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Spaces
                </p>
                {propHits.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => go("/properties")}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-50"
                  >
                    <Building2 className="h-4 w-4 text-slate-400" />
                    <span className="flex-1 truncate text-sm text-slate-700">
                      {p.name}
                    </span>
                    <span className="text-xs text-slate-400">
                      {p.sector}, {p.city}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => openModal("lead")}
          className="hidden items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 sm:inline-flex"
        >
          <Plus className="h-4 w-4" />
          New Enquiry
        </button>

        {/* Notifications */}
        <div ref={bellRef} className="relative">
          <button
            onClick={() => setBellOpen((v) => !v)}
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white ring-2 ring-white">
                {unread}
              </span>
            )}
          </button>
          {bellOpen && (
            <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  Notifications
                </p>
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs font-medium text-brand-600 hover:text-brand-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 && (
                  <p className="px-4 py-6 text-center text-sm text-slate-400">
                    All caught up.
                  </p>
                )}
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "flex gap-3 px-4 py-3",
                      !n.read && "bg-brand-50/50"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                        n.read ? "bg-slate-300" : "bg-brand-500"
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {n.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {n.detail}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {n.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div ref={userRef} className="relative">
          <button
            onClick={() => setUserOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-slate-100"
          >
            <Avatar name={authUser.name} />
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-medium text-slate-900">{authUser.name}</p>
              <p className="text-[11px] text-slate-400">{authUser.role}</p>
            </div>
          </button>
          {userOpen && (
            <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-medium text-slate-900">{authUser.name}</p>
                <p className="text-xs text-slate-400">{authUser.email}</p>
              </div>
              <MenuItem icon={Check} onClick={() => { markAllRead(); setUserOpen(false); }}>
                Mark notifications read
              </MenuItem>
              {!isSupabaseConfigured && (
                <MenuItem
                  icon={RotateCcw}
                  onClick={() => {
                    resetDemo();
                    setUserOpen(false);
                  }}
                >
                  Reset demo data
                </MenuItem>
              )}
              <MenuItem icon={LogOut} onClick={signOut}>
                Sign out
              </MenuItem>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuItem({
  icon: Icon,
  onClick,
  children,
}: {
  icon: typeof Check;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
    >
      <Icon className="h-4 w-4 text-slate-400" />
      {children}
    </button>
  );
}
