import Image from "next/image";
import type { Project } from "@/content/site";

export default function ProjectCard({ title, description, href, image }: Project) {
  return (
    <a
      href={href || undefined}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/40 bg-card transition-colors hover:border-crimson"
    >
      <div className="relative aspect-[9/4] bg-white">
        {image ? (
          <Image src={image} alt="" fill sizes="(min-width: 640px) 430px, 100vw" className="object-cover" />
        ) : (
          <ImagePlaceholder />
        )}
      </div>
      <div className="p-4 pb-6">
        <h3 className="text-xl font-bold text-crimson">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed">{description}</p>
      </div>
    </a>
  );
}

function ImagePlaceholder() {
  return (
    <svg viewBox="0 0 360 160" aria-hidden="true" className="absolute inset-0 size-full">
      <path d="M108 37l56 33M252 37l-56 33M108 123l56-33M252 123l-56-33" stroke="#bbb" fill="none" />
      <text x="180" y="83" textAnchor="middle" fontSize="7.5" fontWeight="600" letterSpacing="0.8" fill="#aaa">
        IMAGE PLACEHOLDER
      </text>
    </svg>
  );
}
