import { site, socialLinks } from "@/content/site";
import SocialLinks from "./ui/SocialLinks";

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-[calc(var(--container-page)+2.5rem)] flex-col items-center gap-5 px-5 py-8 text-sm sm:flex-row sm:justify-between">
      <p>
        © 2026 / {site.firstName} {site.lastName}
      </p>
      <SocialLinks links={socialLinks} />
    </footer>
  );
}
