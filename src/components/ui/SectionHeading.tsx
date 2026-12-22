export default function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-base">
      <span className="shrink-0">
        <span aria-hidden="true" className="mr-1.5 text-crimson">
          {"//"}
        </span>
        {children}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-white/50" />
    </h2>
  );
}
