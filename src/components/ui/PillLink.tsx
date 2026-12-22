import type { ComponentProps } from "react";

/** Outlined pill button. An empty href renders an inert placeholder link. */
export default function PillLink({ href, className = "", ...props }: ComponentProps<"a">) {
  return (
    <a
      href={href || undefined}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/60 px-4 py-1.5 text-sm transition-colors hover:border-crimson hover:bg-crimson ${className}`}
      {...props}
    />
  );
}
