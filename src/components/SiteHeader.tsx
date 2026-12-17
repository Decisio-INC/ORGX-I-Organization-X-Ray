"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";

interface SiteHeaderProps {
  user: { fullName: string; email: string } | null;
}

const NAV_LINKS = [
  { href: "/product", label: "Organization X-Ray" },
  { href: "/radar", label: "Work Radar" },
  { href: "/media-intelligence", label: "Media Intel" },
  { href: "/ai-readiness", label: "AI Readiness" },
  { href: "/org-designer", label: "Org Designer" },
  { href: "/team-simulator", label: "Team Sim" },
  { href: "/roi-calculator", label: "ROI Calc" },
  { href: "/futures-simulator", label: "Futures" },
  { href: "/how-it-works", label: "How It Works" },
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
        <Link
          href="/"
          className="inline-flex items-baseline gap-2.5 text-[var(--ink-primary)] no-underline whitespace-nowrap"
        >
          <span className="font-mono text-sm font-semibold tracking-widest uppercase px-2 py-0.5 border border-[var(--ink-primary)] rounded-sm">
            ORGX
          </span>
          <span className="hidden sm:inline text-xs font-medium tracking-wide text-[var(--ink-muted)] uppercase">
            Organizational Intelligence
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-3">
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
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className="block px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap rounded-md transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}

            {user ? (
              <>
                <li>
                  <Link
                    href="/dashboard"
                    aria-current={pathname.startsWith("/dashboard") ? "page" : undefined}
                    className="block px-3 py-2 text-sm font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={loggingOut}
                    className="px-3 py-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] whitespace-nowrap cursor-pointer"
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
                    className="block px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap"
                  >
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/sign-up"
                    className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md whitespace-nowrap transition-colors"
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
