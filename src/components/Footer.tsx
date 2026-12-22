import { site, socialLinks } from "@/content/site";
import SocialLinks from "./ui/SocialLinks";

export default function Footer() {
  return (
    <footer className="flex flex-col items-center gap-5 px-5 py-8 text-sm sm:flex-row sm:justify-between sm:px-8">
      <p>
        © 2026 / {site.firstName} {site.lastName}
      </p>
      <SocialLinks links={socialLinks} />
    </footer>
  );
}
