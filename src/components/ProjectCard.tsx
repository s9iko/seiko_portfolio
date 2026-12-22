import Image from "next/image";
import type { Project } from "@/content/site";

type Props = Project & {
  /** Large version, used in the carousel. */
  featured?: boolean;
  /** Red outline instead of grey. */
  highlighted?: boolean;
};

export default function ProjectCard({ title, description, href, image, featured, highlighted }: Props) {
  return (
    <a
      href={href || undefined}
      data-highlighted={highlighted || undefined}
      className="card-surface flex h-full flex-col overflow-hidden transition-colors hover:border-crimson focus-visible:-outline-offset-2 data-highlighted:border-crimson"
    >
      <div className={`relative bg-white ${featured ? "aspect-[1.92]" : "aspect-[9/4]"}`}>
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes={featured ? "(min-width: 1024px) 710px, 100vw" : "(min-width: 640px) 430px, 100vw"}
            className="object-cover"
          />
        ) : (
          <ImagePlaceholder className={featured ? "w-3/5" : "w-full"} />
        )}
      </div>
      <div className={featured ? "p-4 pb-6 sm:px-6 sm:pt-6" : "p-4 pb-6"}>
        <h3 className="text-xl font-bold text-crimson">{title}</h3>
        <p className={`text-base leading-relaxed ${featured ? "mt-1 max-w-[25rem]" : "mt-2"}`}>{description}</p>
      </div>
    </a>
  );
}

function ImagePlaceholder({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 360 160" aria-hidden="true" className={`absolute inset-0 m-auto h-full ${className}`}>
      <path d="M108 37l56 33M252 37l-56 33M108 123l56-33M252 123l-56-33" stroke="#bbb" fill="none" />
      <text x="180" y="83" textAnchor="middle" fontSize="7.5" fontWeight="600" letterSpacing="0.8" fill="#aaa">
        IMAGE PLACEHOLDER
      </text>
    </svg>
  );
}
