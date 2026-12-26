"use client";

import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface AnimatedSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<string | SelectOption>;
  placeholder?: string;
  variant?: "light" | "dark";
  ariaLabel?: string;
}

/**
 * Stylish replacement for the native select. The panel opens with a
 * 3D unfold animation, options stagger in one by one, the selected
 * option fills healing green with a check, and the chevron chip
 * rotates inside a coloured circle. Closes on outside click and
 * Escape. Works on light panels and on the dark navy panel.
 */
export default function AnimatedSelect({
  value,
  onChange,
  options,
  placeholder = "Select",
  variant = "light",
  ariaLabel,
}: AnimatedSelectProps) {
  const opts: SelectOption[] = options.map((o) =>
    typeof o === "string" ? { value: o, label: o } : o,
  );
  const selected = opts.find((o) => o.value === value);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const dark = variant === "dark";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const triggerCls = dark
    ? open
      ? "border-healing bg-white/15 text-white shadow-[0_14px_36px_rgba(0,0,0,0.35)] ring-2 ring-healing/30"
      : "border-white/20 bg-white/10 text-white hover:border-healing hover:bg-white/15"
    : open
      ? "border-healing bg-white text-ink shadow-[0_14px_36px_rgba(46,125,91,0.22)] ring-2 ring-healing/20"
      : "border-line bg-slate-50 text-ink hover:border-healing/60 hover:bg-white hover:shadow-[0_6px_20px_rgba(46,125,91,0.12)]";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`group flex h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-4 text-left text-sm font-medium outline-none transition-all duration-300 ${triggerCls}`}
      >
        <span className={`truncate ${selected ? "" : dark ? "text-blue-100/50" : "text-slate-400"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
            open
              ? "rotate-180 bg-healing text-white shadow-[0_4px_12px_rgba(46,125,91,0.4)]"
              : dark
                ? "bg-white/10 text-white group-hover:bg-healing"
                : "bg-pale text-healing group-hover:bg-healing group-hover:text-white"
          }`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="absolute inset-x-0 top-[calc(100%+10px)] z-50 [perspective:700px]">
          <div
            role="listbox"
            aria-label={ariaLabel}
            className={`dropdown-pop overflow-hidden rounded-2xl border backdrop-blur ${
              dark
                ? "border-white/15 bg-navy/95 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
                : "border-line bg-white/95 shadow-[0_24px_60px_rgba(10,31,51,0.18)]"
            }`}
          >
            <div className="max-h-64 overflow-y-auto p-1.5 [scrollbar-width:thin]">
              {opts.map((o, i) => {
                const active = o.value === value;
                return (
                  <button
                    key={`${o.value}-${o.label}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    style={{ animationDelay: `${i * 35}ms` }}
                    onClick={() => {
                      onChange(o.value);
                      setOpen(false);
                      btnRef.current?.focus();
                    }}
                    className={`dropdown-item flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all duration-200 hover:translate-x-1 ${
                      active
                        ? "bg-healing font-bold text-white shadow-[0_8px_20px_rgba(46,125,91,0.35)]"
                        : dark
                          ? "text-pale hover:bg-white/10 hover:text-white"
                          : "text-ink hover:bg-pale"
                    }`}
                  >
                    <span className="truncate">{o.label}</span>
                    {active && (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
