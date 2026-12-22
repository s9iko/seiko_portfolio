import { contactLinks, site } from "@/content/site";
import Icon from "./ui/Icon";
import PillLink from "./ui/PillLink";

export default function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-[calc(var(--container-page)+2.5rem)] px-5 py-28 text-center sm:py-40">
      <h2 className="text-4xl font-bold text-crimson sm:text-[42px] sm:leading-tight">Let’s Connect</h2>
      <p className="mt-3">{site.contactIntro}</p>
      <ul className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-5 md:justify-between">
        {contactLinks.map(({ label, icon, href }) => (
          <li key={label}>
            <a
              href={href || undefined}
              className="flex items-center gap-2.5 text-lg font-semibold transition-colors hover:text-crimson-bright"
            >
              <Icon name={icon} />
              {label}
            </a>
          </li>
        ))}
      </ul>
      <PillLink href={site.resumeHref} download className="mt-14 font-semibold">
        Download Resume
      </PillLink>
    </section>
  );
}
