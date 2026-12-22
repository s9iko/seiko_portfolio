import Image from "next/image";
import { site } from "@/content/site";
import SectionHeading from "./ui/SectionHeading";

export default function About() {
  return (
    <section>
      <SectionHeading>About Me</SectionHeading>
      <div className="sm:px-8">
        <div className="mt-10 flex flex-col items-center gap-6 text-center sm:flex-row sm:gap-9 sm:text-left">
          <Image
            src={site.photo}
            alt={`${site.firstName} ${site.lastName}`}
            width={128}
            height={128}
            className="size-32 shrink-0 rounded-full border-2 border-crimson object-cover"
          />
          <div>
            <p>Hello, I’m</p>
            <p className="text-4xl leading-tight font-bold sm:text-[44px]">
              {site.firstName} <span className="text-crimson">{site.lastName}</span>
            </p>
            <p className="mt-1">{site.role}</p>
          </div>
        </div>
        <div className="mt-12 space-y-5 leading-relaxed">
          {site.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
