"use client";

import { useRef, useState } from "react";
import useMenuDialog from "@/components/kit/useMenuDialog";
import TrumbleLogo from "@/components/ui/TrumbleLogo";

type NavbarDriftProps = {
  brand?: string;
  logoSrc?: string;
  navItems?: { name: string; href: string }[];
  primaryButton?: { text: string; href: string };
  className?: string;
};

export default function NavbarDrift({
  brand = "Trumble Media",
  logoSrc,
  navItems = [
    { name: "Home", href: "#home" },
    { name: "Engine", href: "#engine" },
    { name: "Work", href: "#work" },
    { name: "About", href: "#about" },
  ],
  primaryButton = { text: "Contact", href: "#contact" },
  className,
}: NavbarDriftProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useMenuDialog(open, panelRef, () => setOpen(false));

  return (
    <header className={`fixed left-1/2 top-3.5 z-50 w-[min(var(--container),calc(100%-2*var(--gutter)))] -translate-x-1/2 ${className ?? ""}`}>
      <div ref={panelRef} className="relative border border-border bg-[color-mix(in_srgb,var(--background)_72%,transparent)] text-foreground backdrop-blur-[14px]">
        <div className="flex min-h-[4.5rem] items-center justify-between gap-6 py-2.5 pl-5 pr-2.5">
          <a href="#home" className="flex items-center justify-start text-left shrink-0">
            {logoSrc ? (
              <img src={logoSrc} alt={brand} loading="eager" decoding="async" className="h-[3.5rem] w-auto max-w-[18rem] object-contain" />
            ) : (
              <TrumbleLogo className="text-3xl sm:text-4xl lg:text-5xl leading-[0.85] text-left" />
            )}
          </a>
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => (
              <a key={item.href + item.name} href={item.href} className="whitespace-nowrap text-[length:var(--text-small)] text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none">
                {item.name}
              </a>
            ))}
          </nav>
          <div className="flex h-full items-center gap-1.5">
            <a href={primaryButton.href} className="btn-primary hidden h-full min-h-0 gap-2 px-4 text-[length:var(--text-small)] lg:flex">
              <p>{primaryButton.text}</p>
              <p aria-hidden="true">·</p>
            </a>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="relative flex aspect-square h-10 w-10 items-center justify-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_40%,transparent)] lg:hidden"
            >
              <div aria-hidden="true" className={`absolute h-px w-4 bg-current transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <div aria-hidden="true" className={`absolute h-px w-4 bg-current transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </div>
        <div className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)] lg:absolute lg:right-[-1px] lg:top-full lg:mt-[7px] lg:w-[22rem] lg:bg-background lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`} inert={!open}>
          <div className="overflow-hidden">
            <nav aria-label="Mobile" className="flex flex-col border-t border-border px-4 pb-4 pt-2 lg:border">
              {navItems.map((item) => (
                <a key={item.href + item.name} href={item.href} onClick={() => setOpen(false)} className="border-b border-border py-3.5 text-[length:var(--text-h3)] font-light tracking-[-0.03em]">
                  {item.name}
                </a>
              ))}
              <a href={primaryButton.href} onClick={() => setOpen(false)} className="btn-primary mt-4 w-full lg:hidden">
                <p className="btn-label">{primaryButton.text}</p>
              </a>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
