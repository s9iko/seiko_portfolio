import type { ExperienceEntry } from "@/content/site";

export default function Timeline({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <ol className="mt-9 ml-1">
      {entries.map((entry) => (
        <TimelineItem key={`${entry.organization}-${entry.period}`} {...entry} />
      ))}
    </ol>
  );
}

function TimelineItem({ organization, role, period, details }: ExperienceEntry) {
  return (
    <li className="group relative pb-10 pl-8 last:pb-0 sm:pl-14">
      {/* Runs from this dot to the next one; the last entry has none. */}
      <span
        aria-hidden="true"
        className="absolute top-3 -bottom-3 left-[5.5px] w-px bg-white/40 group-last:hidden"
      />
      <span aria-hidden="true" className="absolute top-1.5 left-0 z-10 size-3 rounded-full bg-crimson" />
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3>{organization}</h3>
        <p className="text-sm text-muted sm:shrink-0">{period}</p>
      </div>
      <p className="text-sm text-crimson-bright">{role}</p>
      <ul className="mt-4 list-disc space-y-4 pl-5 text-[15px] leading-relaxed marker:text-[0.7em] sm:max-w-[36rem]">
        {details.map((detail) => (
          <li key={detail} className="whitespace-pre-line">
            {detail}
          </li>
        ))}
      </ul>
    </li>
  );
}
