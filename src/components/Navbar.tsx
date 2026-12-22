"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import CloudLogo from "./ui/CloudLogo";
import Icon from "./ui/Icon";

const items = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Me" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact me" },
];

export default function Navbar() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    // A section is active while it crosses a thin band at mid-screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-49% 0px -50% 0px" },
    );
    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 sm:top-6">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-page items-center justify-between rounded-full border border-white/50 bg-panel/90 px-3 py-1 backdrop-blur-md sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-4"
      >
        <a href="#home" aria-label="Back to top" className="justify-self-start">
          <CloudLogo className="h-6 w-auto" />
        </a>
        <ul className="flex items-center text-xs sm:gap-1 sm:text-[13px]">
          {items.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-label={id === "home" ? label : undefined}
                aria-current={active === id ? "location" : undefined}
                className={`flex h-7 items-center rounded-full px-2.5 whitespace-nowrap transition-colors sm:px-3 ${
                  active === id ? "bg-pill" : "hover:text-crimson-bright"
                }`}
              >
                {id === "home" ? <Icon name="home" className="size-4" /> : label}
              </a>
            </li>
          ))}
        </ul>
        <span className="hidden justify-self-end text-[13px] sm:block">{site.location}</span>
      </nav>
    </header>
  );
}
