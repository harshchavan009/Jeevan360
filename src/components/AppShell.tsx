"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  Calculator,
  ChevronRight,
  ClipboardCheck,
  Command,
  FileSearch,
  FileText,
  FolderLock,
  Globe,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import type { PublicUser } from "@/lib/auth";
import { LANGUAGE_LABELS } from "@/lib/i18n";
import type { SupportedLanguage } from "@/lib/knowledge-base";
import { formatShortDate } from "@/lib/format";
import { BrandMark } from "./BrandMark";
import { useLanguage } from "./LanguageProvider";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  href: string;
  read: boolean;
  createdAt: string;
}

interface SearchHit {
  title: string;
  href: string;
  kind: string;
}

export function AppShell({
  user,
  demoMode,
  children,
}: {
  user: PublicUser;
  demoMode: boolean;
  children: React.ReactNode;
}) {
  void demoMode; // Never expose raw env flag badge in UI
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdResults, setCmdResults] = useState<SearchHit[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications: NotificationItem[]; unreadCount: number };
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {}
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [pathname, loadNotifications]);

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
    setUserMenuOpen(false);
    setCmdOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setSidebarOpen(false);
        setNotifOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!cmdOpen) return;
    const handle = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(cmdQuery)}`)
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d: { results: SearchHit[] }) => setCmdResults(d.results))
        .catch(() => setCmdResults([]));
    }, 120);
    return () => window.clearTimeout(handle);
  }, [cmdOpen, cmdQuery]);

  const markAllRead = async () => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    if (res.ok) {
      const data = (await res.json()) as { notifications: NotificationItem[]; unreadCount: number };
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    }
  };

  const navGroups = [
    {
      label: "Plan",
      items: [
        { href: "/app", label: t.appDashboard, icon: LayoutDashboard, exact: true },
        { href: "/app/planner", label: t.appPlanner, icon: Calculator },
        { href: "/app/simulator", label: t.appSimulator, icon: LineChart },
        { href: "/app/calculators", label: "Calculators", icon: Calculator },
        { href: "/app/reports", label: t.appReports, icon: FileText },
      ],
    },
    {
      label: "Learn",
      items: [
        { href: "/app/learn", label: "Learn Hub", icon: BookOpen },
        { href: "/app/assistant", label: t.appAssistant, icon: MessageSquare },
      ],
    },
    {
      label: "Protect",
      items: [
        { href: "/app/policies", label: "My Policies", icon: ShieldCheck },
        { href: "/app/decoder", label: t.appDecoder, icon: FileSearch },
        { href: "/app/vault", label: t.appVault, icon: FolderLock },
        { href: "/app/claims", label: "Claims & Help", icon: ClipboardCheck },
      ],
    },
    {
      label: "Account",
      items: [{ href: "/app/settings", label: "Settings", icon: Settings }],
    },
  ];

  const allItems = navGroups.flatMap((g) => g.items);
  const isActive = (item: { href: string; exact?: boolean }) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);
  const activeLabel = allItems.find((item) => isActive(item))?.label ?? t.appDashboard;

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--color-border)] shrink-0">
        <Link href="/" aria-label="JEEVAN360 Home">
          <BrandMark />
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-[6px] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle)]"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4" aria-label="Workspace navigation">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--color-navy)] text-white"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle)] hover:text-[var(--color-navy)]"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom User Menu */}
      <div className="relative p-3 border-t border-[var(--color-border)] shrink-0">
        <button
          type="button"
          onClick={() => setUserMenuOpen((v) => !v)}
          className="w-full flex items-center gap-2.5 rounded-[6px] p-2 hover:bg-[var(--color-subtle)] transition-colors text-left cursor-pointer"
          aria-expanded={userMenuOpen}
        >
          <span className="w-8 h-8 rounded-[6px] bg-[var(--color-teal-soft)] text-[var(--color-teal)] flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-[var(--color-navy)] truncate">{user.fullName}</span>
            <span className="block text-[11px] text-[var(--color-text-muted)] truncate">{user.email}</span>
          </span>
        </button>

        {userMenuOpen && (
          <div className="absolute bottom-16 left-3 right-3 rounded-[8px] border border-[var(--color-border)] bg-white shadow-lg py-1.5 text-xs z-40">
            <Link href="/app/settings" className="flex items-center gap-2 px-3 py-2 hover:bg-[var(--color-subtle)] text-[var(--color-navy)]">
              <Settings className="w-3.5 h-3.5" /> Profile & Settings
            </Link>
            <div className="px-3 py-2 border-y border-[var(--color-border)] my-1">
              <label className="flex items-center justify-between gap-2 text-[var(--color-text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[var(--color-teal)]" /> Language
                </span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                  className="border border-[var(--color-border)] rounded-[4px] px-1.5 py-0.5 text-[11px] bg-white text-[var(--color-navy)]"
                >
                  {(["en", "hi", "gu"] as SupportedLanguage[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_LABELS[code]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[var(--color-crimson-soft)] text-[var(--color-crimson)] font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> {t.appSignOut}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--color-canvas)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-[var(--color-border)] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <aside role="dialog" aria-modal="true" aria-label="Workspace menu" className="relative z-10 w-64 max-w-[85vw] h-full border-r border-[var(--color-border)] bg-white">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Command Palette (Ctrl/Cmd + K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setCmdOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick search"
            className="relative z-10 w-full max-w-lg rounded-[8px] border border-[var(--color-border)] bg-white shadow-xl overflow-hidden"
          >
            <div className="flex items-center gap-2 px-3.5 border-b border-[var(--color-border)]">
              <Search className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
              <input
                autoFocus
                type="search"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search pages, articles, reports, vault documents..."
                className="w-full h-11 text-sm bg-transparent focus:outline-none text-[var(--color-navy)]"
              />
              <button type="button" onClick={() => setCmdOpen(false)} className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-navy)]">
                Esc
              </button>
            </div>
            <ul className="max-h-72 overflow-y-auto divide-y divide-[var(--color-border)]">
              {cmdResults.length === 0 ? (
                <li className="px-4 py-6 text-center text-xs text-[var(--color-text-muted)]">
                  No matching results found.
                </li>
              ) : (
                cmdResults.map((hit) => (
                  <li key={`${hit.kind}-${hit.href}-${hit.title}`}>
                    <Link
                      href={hit.href}
                      onClick={() => setCmdOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-[var(--color-subtle)]"
                    >
                      <span className="font-medium text-[var(--color-navy)] truncate">{hit.title}</span>
                      <span className="text-[11px] text-[var(--color-text-muted)] shrink-0 ml-3">{hit.kind}</span>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[var(--color-border)] px-4 lg:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 -ml-1 rounded-[6px] border border-[var(--color-border)] text-[var(--color-navy)]"
              aria-label="Open workspace menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
              <Link href="/app" className="text-[var(--color-text-muted)] hover:text-[var(--color-navy)] hidden sm:inline">
                Workspace
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--color-text-muted)] hidden sm:inline shrink-0" />
              <span className="font-semibold text-[var(--color-navy)] truncate">{activeLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 h-8 px-2.5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-canvas)] hover:bg-[var(--color-subtle)] text-xs text-[var(--color-text-secondary)] cursor-pointer"
              aria-label="Search workspace"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search...</span>
              <span className="hidden md:inline-flex items-center gap-0.5 text-[10px] text-[var(--color-text-muted)] border border-[var(--color-border)] rounded-[3px] px-1 bg-white">
                <Command className="w-2.5 h-2.5" />K
              </span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex items-center justify-center w-8 h-8 rounded-[6px] border border-[var(--color-border)] bg-white hover:bg-[var(--color-subtle)] text-[var(--color-navy)] cursor-pointer"
                aria-label="Notifications"
                aria-expanded={notifOpen}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-[4px] bg-[var(--color-teal)] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-[8px] border border-[var(--color-border)] bg-white shadow-lg overflow-hidden z-40">
                  <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
                    <span className="text-xs font-bold text-[var(--color-navy)]">Notifications</span>
                    {unreadCount > 0 && (
                      <button type="button" onClick={markAllRead} className="text-[11px] font-semibold text-[var(--color-teal)] hover:underline cursor-pointer">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <ul className="max-h-72 overflow-y-auto divide-y divide-[var(--color-border)] text-xs">
                    {notifications.length === 0 ? (
                      <li className="px-4 py-6 text-center text-[var(--color-text-muted)]">
                        No notifications yet.
                      </li>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <li key={n.id} className={n.read ? "bg-white" : "bg-[var(--color-teal-soft)]/45"}>
                          <Link href={n.href} className="block px-3.5 py-2.5 hover:bg-[var(--color-subtle)]">
                            <p className="font-semibold text-[var(--color-navy)]">{n.title}</p>
                            <p className="text-[var(--color-text-secondary)] mt-0.5">{n.message}</p>
                            <time className="block text-[10px] text-[var(--color-text-muted)] mt-1 tabular-nums">
                              {formatShortDate(n.createdAt)}
                            </time>
                          </Link>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Single Global Language Switcher */}
            <label className="inline-flex items-center gap-1 h-8 text-xs text-[var(--color-text-secondary)] border border-[var(--color-border)] rounded-[6px] px-2 bg-white">
              <Globe className="w-3.5 h-3.5 text-[var(--color-teal)]" aria-hidden="true" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="bg-transparent text-xs font-medium text-[var(--color-navy)] focus:outline-none cursor-pointer"
                aria-label="Workspace language"
              >
                {(["en", "hi", "gu"] as SupportedLanguage[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-7 lg:py-7 max-w-[1320px] w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-[var(--color-border)] bg-white px-4 lg:px-7 py-3 text-[11px] text-[var(--color-text-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span>
            Independent educational prototype for SBI Life IdeationX 3.0. Not an official SBI Life product or regulated advice.
          </span>
          <div className="flex gap-3">
            <Link href="/privacy" className="hover:underline">Privacy</Link>
            <Link href="/terms" className="hover:underline">Terms</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
