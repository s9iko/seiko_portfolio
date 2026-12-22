import type { SocialLink } from "@/content/site";
import Icon from "./Icon";

type Props = { links: SocialLink[]; size?: "sm" | "lg"; className?: string };

export default function SocialLinks({ links, size = "sm", className = "" }: Props) {
  return (
    <ul className={`flex items-center ${size === "lg" ? "gap-6 sm:gap-9" : "gap-6"} ${className}`}>
      {links.map(({ label, icon, href }) => (
        <li key={label}>
          <a
            href={href || undefined}
            aria-label={label}
            className="tap-target block transition-colors hover:text-crimson-bright"
          >
            <Icon name={icon} className={size === "lg" ? "size-8 sm:size-11" : "size-5"} />
          </a>
        </li>
      ))}
    </ul>
  );
}
