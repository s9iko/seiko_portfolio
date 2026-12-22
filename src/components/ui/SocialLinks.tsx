import type { SocialLink } from "@/content/site";
import Icon from "./Icon";

export default function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  return (
    <ul className={`flex items-center gap-6 ${className}`}>
      {links.map(({ label, icon, href }) => (
        <li key={label}>
          <a
            href={href || undefined}
            aria-label={label}
            className="block transition-colors hover:text-crimson-bright"
          >
            <Icon name={icon} />
          </a>
        </li>
      ))}
    </ul>
  );
}
