import Image from "next/image";
import { site, socialLinks } from "@/content/site";
import SectionHeading from "./ui/SectionHeading";
import SocialLinks from "./ui/SocialLinks";

export default function About() {
  return (
    <section>
      <SectionHeading>About Me</SectionHeading>
      <div className="sm:px-4">
        <div className="mt-10 flex flex-col items-center gap-8 text-center sm:flex-row sm:gap-14 sm:text-left">
          <Image
            src={site.photo}
            alt={`${site.firstName} ${site.lastName}`}
            width={168}
            height={168}
            className="size-40 rounded-full border-2 border-crimson object-cover sm:size-42"
          />
          <div>
            <h1>
              <span className="block text-base">Hello, I’m</span>{" "}
              <span className="block text-4xl leading-tight font-bold sm:text-[44px]">
                {site.firstName} <span className="text-crimson">{site.lastName}</span>
              </span>
            </h1>
            <p className="mt-1">{site.role}</p>
            <SocialLinks links={socialLinks} className="mt-5 justify-center sm:justify-start" />
          </div>
        </div>
        <div className="mt-10 space-y-5 leading-relaxed">
          {site.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
