import { site, socialLinks } from "@/content/site";
import SocialLinks from "./ui/SocialLinks";

export default function Footer() {
  return (
    <footer className="flex flex-col items-center gap-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] text-base sm:flex-row sm:justify-between sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] lg:text-sm">
      <p>
        © 2026 / {site.firstName} {site.lastName}
      </p>
      <SocialLinks links={socialLinks} />
    </footer>
  );
}
