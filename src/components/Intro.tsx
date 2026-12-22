import { site, socialLinks } from "@/content/site";
import NameLoop from "./NameLoop";
import SocialLinks from "./ui/SocialLinks";

export default function Intro() {
  return (
    <section id="intro" className="page-gutter py-24 sm:pt-32 sm:pb-42">
      <div className="mx-auto max-w-page md:pl-[10%] lg:pl-[8.5rem]">
        <p className="text-xl sm:text-[28px]">Hello, I’m</p>
        {/* NameLoop inherits its font from here. The vw cap keeps it on one line on phones. */}
        <h1 className="text-[min(10vw,4.5rem)] leading-tight font-bold sm:my-2">
          <NameLoop />
        </h1>
        <p className="text-xl sm:text-[28px]">{site.role}</p>
        <SocialLinks links={socialLinks} size="lg" className="mt-7 sm:mt-9" />
      </div>
    </section>
  );
}
