"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import CloudLogo from "./ui/CloudLogo";
import Icon from "./ui/Icon";

const items = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "about", label: "About Me" },
  { id: "contact", label: "Contact me" },
];

/** Sections to watch, and the link each one highlights. The intro has no link of its own. */
const highlights: Record<string, string> = {
  home: "home",
  intro: "home",
  projects: "projects",
  about: "about",
  contact: "contact",
};

export default function Navbar() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // A section is active while it crosses a thin band at mid-screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(highlights[entry.target.id]);
      },
      { rootMargin: "-49% 0px -50% 0px" },
    );
    for (const id of Object.keys(highlights)) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  // Phone menu: closes on Escape or on a tap anywhere outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-50 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:top-[max(1.5rem,env(safe-area-inset-top))]">
      <nav
        ref={nav}
        aria-label="Main"
        className="relative mx-auto flex max-w-page items-center justify-between rounded-full border border-white/50 bg-panel/90 px-3 py-1 backdrop-blur-md sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-4"
      >
        <a href="#home" aria-label="Back to top" className="tap-target justify-self-start">
          <CloudLogo className="h-6 w-auto" />
        </a>

        {/* Four links do not fit beside the logo on a phone, so they open from a button. */}
        <button
          ref={toggle}
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen((v) => !v)}
          className="tap-target flex size-8 cursor-pointer items-center justify-center rounded-full sm:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className="size-6">
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>
        <ul
          id="nav-menu"
          hidden={!open}
          className="absolute inset-x-0 top-full mt-2 rounded-3xl border border-white/50 bg-panel/95 p-2 sm:hidden"
        >
          {items.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-12 items-center gap-3 rounded-full px-4 text-base ${active === id ? "bg-pill" : ""}`}
              >
                {id === "home" && <Icon name="home" className="size-5" />}
                {label}
              </a>
            </li>
          ))}
        </ul>

        <ul className="hidden items-center text-base sm:flex sm:gap-1 lg:text-[13px]">
          {items.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-label={id === "home" ? label : undefined}
                aria-current={active === id ? "location" : undefined}
                className={`tap-target flex h-7 items-center rounded-full px-2.5 whitespace-nowrap transition-colors sm:px-3 ${
                  active === id ? "bg-pill" : "hover:text-crimson-bright"
                }`}
              >
                {id === "home" ? <Icon name="home" className="size-4" /> : label}
              </a>
            </li>
          ))}
        </ul>
        <span className="hidden justify-self-end text-base sm:block lg:text-[13px]">{site.location}</span>
      </nav>
    </header>
  );
}
