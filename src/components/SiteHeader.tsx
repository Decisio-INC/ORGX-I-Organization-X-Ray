"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu } from "lucide-react";

interface SiteHeaderProps {
  user: { fullName: string; email: string } | null;
}

const SUITE_MODULES = [
  {
    href: "/product",
    code: "01",
    label: "Organization X-Ray",
    detail: "6-dimension deterministic diagnostic & transformation blueprint",
  },
  {
    href: "/radar",
    code: "02",
    label: "Future of Work Radar",
    detail: "Continuous foresight intelligence on agentic operating models",
  },
  {
    href: "/media-intelligence",
    code: "03",
    label: "Video-to-Intelligence",
    detail: "Structured strategic synthesis from leadership & board media",
  },
  {
    href: "/ai-readiness",
    code: "04",
    label: "AI Readiness Audit",
    detail: "Five-pillar governance, data & bounded-pilot assessment",
  },
  {
    href: "/org-designer",
    code: "05",
    label: "AI Organization Designer",
    detail: "Adaptive topologies, span of control & decision-right matrices",
  },
  {
    href: "/team-simulator",
    code: "06",
    label: "Human-Agent Team Sim",
    detail: "Throughput, reviewer bottlenecks & supervision-ratio stress tests",
  },
  {
    href: "/roi-calculator",
    code: "07",
    label: "Automation ROI Calc",
    detail: "Risk-adjusted payback, net value & failure-cost modeling",
  },
  {
    href: "/futures-simulator",
    code: "08",
    label: "Strategic Futures Sim",
    detail: "Multi-horizon resilience scenarios under macro & AI shocks",
  },
];

const PRIMARY_LINKS = [
  { href: "/product", label: "Organization X-Ray" },
  { href: "/how-it-works", label: "Methodology" },
  { href: "/sample-report", label: "Sample Report" },
  { href: "/pricing", label: "Pricing" },
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
];

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const suiteRef = useRef<HTMLDivElement>(null);
  const [isWide, setIsWide] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (
      typeof HTMLElement !== "undefined" &&
      !Object.hasOwn(HTMLElement.prototype, "popover")
    ) {
      // Feature-detected progressive enhancement fallback for older browsers
      import("@oddbird/popover-polyfill").catch(() => {});
    }
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    const measure = () => {
      header.classList.add("is-wide");
      menu.removeAttribute("popover");
      const fits = inner.scrollWidth <= inner.clientWidth + 2;
      setIsWide(fits);
      if (fits) {
        header.classList.add("is-wide");
        menu.removeAttribute("popover");
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
      }
    };

    measure();
    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(inner);
    return () => ro.disconnect();
  }, [user, pathname]);

  useEffect(() => {
    (suiteRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null)?.hidePopover?.();
    if (!isWide) {
      (menuRef.current as (HTMLUListElement & { hidePopover?: () => void }) | null)?.hidePopover?.();
    }
  }, [pathname, isWide]);

  async function handleSignOut() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header
      ref={headerRef}
      className={`site-header ${isWide ? "is-wide" : ""}`}
    >
      {/* Translucent Executive Blue Command Ribbon */}
      <div className="exec-ribbon">
        <div className="max-w-[76rem] mx-auto px-5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="tracking-[0.14em] uppercase text-sky-100">
            ORGX Intelligence · Diagnostic Architecture v1.1 · Human-Agent Operating Models
          </span>
          <Link
            href="/sample-report"
            className="text-sky-300 hover:text-white font-semibold whitespace-nowrap transition-colors"
          >
            Inspect Live Sample X-Ray →
          </Link>
        </div>
      </div>

      <div ref={innerRef} className="header-inner">
        <Link
          href="/"
          className="inline-flex items-baseline gap-2.5 text-white no-underline whitespace-nowrap"
        >
          <span className="font-mono text-sm font-semibold tracking-widest uppercase px-2 py-0.5 border border-sky-300/50 bg-sky-500/10 text-white rounded-sm">
            ORGX
          </span>
          <span className="hidden sm:inline text-xs font-medium tracking-wider text-sky-200/80 uppercase">
            Organizational Intelligence
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2">
          {isWide && (
            <div className="relative">
              <button
                type="button"
                className="suite-button inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 whitespace-nowrap rounded-md transition-colors cursor-pointer"
                {...({
                  popovertarget: "suite-popover",
                  popovertargetaction: "toggle",
                } as Record<string, string>)}
                aria-controls="suite-popover"
              >
                <span>Suite</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <div
                id="suite-popover"
                ref={suiteRef}
                popover="auto"
                className="suite-popover text-[var(--ink-primary)]"
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--border-hairline)]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Shared Organizational Intelligence Engine · 8 Modules
                  </span>
                  <Link
                    href="/product#suite"
                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    Overview →
                  </Link>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {SUITE_MODULES.map((mod) => {
                    const active = pathname === mod.href;
                    return (
                      <Link
                        key={mod.href}
                        href={mod.href}
                        aria-current={active ? "page" : undefined}
                        className={`block p-2.5 rounded-md border transition-colors ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--bg-subtle)]"
                            : "border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-[var(--accent-primary)] font-semibold">
                            {mod.code}
                          </span>
                          <span className="text-sm font-semibold text-[var(--ink-primary)]">
                            {mod.label}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-snug">
                          {mod.detail}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            className="menu-button"
            {...({
              popovertarget: "site-menu",
              popovertargetaction: "toggle",
            } as Record<string, string>)}
            aria-controls="site-menu"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
            <span>Menu</span>
          </button>

          <ul id="site-menu" ref={menuRef} className="site-menu">
            {PRIMARY_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className="nav-link block px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap rounded-md transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}

            {!isWide && (
              <li className="pt-2 mt-1 border-t border-[var(--border-hairline)]">
                <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
                  Intelligence Suite
                </p>
                <div className="grid grid-cols-1 gap-0.5">
                  {SUITE_MODULES.slice(1).map((mod) => (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      aria-current={pathname === mod.href ? "page" : undefined}
                      className="block px-3 py-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] rounded-md"
                    >
                      {mod.code}. {mod.label}
                    </Link>
                  ))}
                </div>
              </li>
            )}

            {user ? (
              <>
                <li>
                  <Link
                    href="/dashboard"
                    aria-current={pathname.startsWith("/dashboard") ? "page" : undefined}
                    className="nav-link block px-3 py-2 text-sm font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={loggingOut}
                    className={`px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                      isWide
                        ? "text-slate-300 hover:text-white"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {loggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    href="/auth/sign-in"
                    aria-current={pathname === "/auth/sign-in" ? "page" : undefined}
                    className="nav-link block px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/sign-up"
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md whitespace-nowrap transition-colors shadow-sm"
                  >
                    Run Your Organization X-Ray
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
