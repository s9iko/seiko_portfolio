import CrowPreloader from "@/components/crow-preloader/CrowPreloader";

/** The frames CrowHero draws, so the page opens with the portrait ready. */
const heroFrames = Array.from({ length: 9 }, (_, i) => `/crow-frames/${i}.webp`);

/** Adds the loading screen around every page. Delete this file to remove it. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Deliberately plays in full even when the system asks for reduced motion.
          Remove reducedMotion={false} to follow the visitor's setting. */}
      <CrowPreloader images={heroFrames} reducedMotion={false} />
      {/* display: contents, so this wrapper has no effect on the page's layout. */}
      <div id="site-content" className="contents">
        {children}
      </div>
    </>
  );
}
