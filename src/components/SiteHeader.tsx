"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { OrgxLogo } from "./OrgxLogo";

interface SiteHeaderProps {
  user: { fullName: string; email: string } | null;
}

const SUITE_MODULES = [
  {
    href: "/product",
    label: "Organization X-Ray",
    detail: "6-dimension diagnostic & 30/60/90-day roadmap",
  },
  {
    href: "/health-check",
    label: "Free Health Check",
    detail: "5-minute 12-question baseline & friction scan",
  },
  {
    href: "/radar",
    label: "Future of Work Radar",
    detail: "Continuous foresight on agentic operating models",
  },
  {
    href: "/media-intelligence",
    label: "Video-to-Intelligence",
    detail: "Structured synthesis from leadership media",
  },
  {
    href: "/ai-readiness",
    label: "AI Readiness Audit",
    detail: "Five-pillar governance, data & pilot readiness",
  },
  {
    href: "/org-designer",
    label: "AI Organization Designer",
    detail: "Target topologies, span of control & decision rights",
  },
  {
    href: "/team-simulator",
    label: "Human-Agent Team Sim",
    detail: "Throughput, reviewer queues & supervision ratios",
  },
  {
    href: "/roi-calculator",
    label: "Automation ROI Calc",
    detail: "Risk-adjusted payback & sensitivity economics",
  },
  {
    href: "/futures-simulator",
    label: "Strategic Futures Sim",
    detail: "Resilience scenarios under macro & AI shocks",
  },
];

const PRIMARY_LINKS = [
  { href: "/product", label: "Organization X-Ray" },
  { href: "/health-check", label: "Health Check" },
  { href: "/sample-report", label: "Sample Report" },
  { href: "/pricing", label: "Pricing" },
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
    const safeHidePopover = (el: HTMLElement | null) => {
      if (!el || !el.hasAttribute("popover")) return;
      try {
        if (el.matches(":popover-open")) {
          (el as HTMLElement & { hidePopover?: () => void }).hidePopover?.();
        }
      } catch {
        // Ignore browsers/states where popover is not open or unsupported
      }
    };
    safeHidePopover(suiteRef.current);
    if (!isWide) {
      safeHidePopover(menuRef.current);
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
      <div ref={innerRef} className="header-inner">
        <Link href="/" className="flex items-center no-underline group shrink-0">
          <OrgxLogo theme="light" subtitle="Organization X-Ray" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2">
          {isWide && (
            <div className="relative">
              <button
                type="button"
                className="suite-button inline-flex items-center gap-1 px-2.5 py-2 text-[13px] font-medium text-[#12151C] hover:text-[#8F6822] whitespace-nowrap cursor-pointer"
                {...({
                  popovertarget: "suite-popover",
                  popovertargetaction: "toggle",
                } as Record<string, string>)}
                aria-controls="suite-popover"
              >
                <span>Platform Suite</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <div
                id="suite-popover"
                ref={suiteRef}
                popover="auto"
                className="suite-popover"
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E2DFD6]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5A606B]">
                    Organizational Intelligence Suite
                  </span>
                  <Link
                    href="/product#suite"
                    className="text-xs font-semibold text-[#8F6822] hover:underline"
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
                        className={`block p-2.5 border rounded transition-colors ${
                          active
                            ? "border-[#A87D2D] bg-[#F8F8F5]"
                            : "border-transparent hover:border-[#E2DFD6] hover:bg-[#F8F8F5]"
                        }`}
                      >
                        <span className="block text-sm font-semibold text-[#12151C]">
                          {mod.label}
                        </span>
                        <p className="text-xs text-[#333842] mt-0.5 leading-snug">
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
                    className="nav-link block px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}

            {!isWide && (
              <li className="pt-2 mt-1 border-t border-[#E2DFD6]">
                <p className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#5A606B]">
                  Platform Suite
                </p>
                <div className="grid grid-cols-1 gap-0.5">
                  {SUITE_MODULES.map((mod) => (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      aria-current={pathname === mod.href ? "page" : undefined}
                      className="block px-2.5 py-1.5 text-sm text-[#333842] hover:text-[#8F6822]"
                    >
                      {mod.label}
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
                    className="nav-link block px-2.5 py-2 text-[13px] font-semibold whitespace-nowrap"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={loggingOut}
                    className="px-2.5 py-2 text-[13px] font-medium text-[#5A606B] hover:text-[#8F6822] whitespace-nowrap cursor-pointer"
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
                    className="nav-link block px-2.5 py-2 text-[13px] font-medium whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/health-check"
                    className="orgx-btn-gold !py-2 !px-4 text-[13px] whitespace-nowrap"
                  >
                    Free 5-Min Check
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
