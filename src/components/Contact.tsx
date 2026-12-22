import { contactLinks, site } from "@/content/site";
import Icon from "./ui/Icon";
import PillLink from "./ui/PillLink";

export default function Contact() {
  return (
    <section id="contact" className="panel-surface page-gutter py-20 text-center sm:py-23">
      <div className="mx-auto max-w-page">
        <h2 className="text-4xl font-bold text-crimson sm:text-[42px] sm:leading-tight">Let’s Connect</h2>
        <p className="mt-3">{site.contactIntro}</p>
        <ul className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-5 md:justify-between">
          {contactLinks.map(({ label, icon, href }) => (
            <li key={label}>
              <a
                href={href || undefined}
                className="tap-target flex items-center gap-2.5 text-lg font-semibold transition-colors hover:text-crimson-bright lg:gap-3 lg:text-[22px]"
              >
                <Icon name={icon} className="size-5 lg:size-7" />
                {label}
              </a>
            </li>
          ))}
        </ul>
        <PillLink href={site.resumeHref} download className="mt-16 font-semibold">
          Download Resume
        </PillLink>
      </div>
    </section>
  );
}
