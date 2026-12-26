"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { navigation, site, socialShares } from "@/lib/site";

function Wordmark({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="The Complete Health Care home"
      className={footer ? "inline-flex items-center gap-3" : "flex items-center gap-3"}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/tchc-mark.png"
        alt=""
        className={footer ? "h-12 w-12 object-contain" : "h-11 w-11 object-contain"}
      />
      {footer ? (
        <span>
          <span className="block font-serif text-[26px] font-medium leading-none text-white">
            The Complete
          </span>
          <span className="mt-1.5 block text-[11px] font-bold uppercase tracking-[0.3em] text-[#9AD6BB]">
            Health Care
          </span>
        </span>
      ) : (
        <span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/tchc-wordmark.png"
            alt="The Complete Health Care"
            className="h-auto w-44 sm:w-52"
          />
        </span>
      )}
    </Link>
  );
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (path: string) =>
    pathname === path || (path === "/services" && pathname.startsWith("/care"));

  return (
    <div className="flex min-h-screen flex-col bg-white text-body antialiased">
      {/* Top announcement bar */}
      <div className="bg-brand-dark text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2 text-xs sm:px-8 sm:text-sm">
          <span>{site.topbarLine}</span>
          <a
            className="font-semibold text-white transition-colors hover:text-pale"
            href={site.phone1Href}
          >
            Call: {site.phone1Display} / {site.phone2Display}
          </a>
        </div>
      </div>

      {/* Sticky header */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 shadow-sm backdrop-blur">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Wordmark />
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            className="btn-3d btn-light btn-sm md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
          <nav
            className={`${
              menuOpen
                ? "absolute inset-x-0 top-full flex border-t border-line bg-white px-5 py-4 shadow-lg"
                : "hidden"
            } flex-col gap-1 md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            {navigation.map(([label, path]) => (
              <Link
                key={path}
                href={path}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors hover:bg-pale hover:text-brand md:px-0 md:py-1 md:hover:bg-transparent ${
                  isActive(path) ? "text-brand" : "text-body"
                }`}
              >
                {label}
              </Link>
            ))}
            <Link
              href="/appointment"
              onClick={() => setMenuOpen(false)}
              className="btn-3d btn-primary mt-2 md:mt-0"
            >
              Book a consultation
            </Link>
          </nav>
        </div>
      </header>

      <main key={pathname} className="page-enter flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-navy text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-14 sm:px-8 md:grid-cols-[1.2fr_.8fr_1fr] md:gap-12">
          <div>
            <Wordmark footer />
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              24/7 doorstep doctor visits and skilled nursing services, delivered with care and
              respect across Chennai.
            </p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Share TCHC
            </p>
            <div className="mt-3 flex gap-2">
              {socialShares.map(({ name, href, path }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Share The Complete Health Care on ${name}`}
                  title={`Share on ${name}`}
                  className="btn-3d btn-ghost btn-icon-3d"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                    <path d={path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="md:pt-2">
            <p className="font-bold text-white">Explore</p>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {navigation.map(([label, path]) => (
                <Link key={path} href={path} className="transition-colors hover:text-[#9AD6BB]">
                  {label}
                </Link>
              ))}
              <Link href="/appointment" className="transition-colors hover:text-[#9AD6BB]">
                Book a visit
              </Link>
            </div>
          </div>

          <div className="md:pt-2">
            <p className="font-bold text-white">Talk with our care team</p>
            <a
              href={site.phone1Href}
              className="mt-4 block text-lg font-bold text-white transition-colors hover:text-[#9AD6BB]"
            >
              {site.phone1Display}
            </a>
            <a
              href={site.phone2Href}
              className="mt-1 block text-lg font-bold text-white transition-colors hover:text-[#9AD6BB]"
            >
              {site.phone2Display}
            </a>
            <a
              href={site.emailHref}
              className="mt-2 block text-sm transition-colors hover:text-[#9AD6BB]"
            >
              {site.email}
            </a>
            <a
              href={site.url}
              className="mt-2 block text-sm transition-colors hover:text-[#9AD6BB]"
            >
              {site.domain}
            </a>
            <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">{site.address}</p>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} The Complete Health Care. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
