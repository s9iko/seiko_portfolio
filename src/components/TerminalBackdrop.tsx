import FaultyTerminal from "./faulty-terminal/FaultyTerminal";

/** Fills its positioned parent. The sticky child keeps a screen-sized canvas in view while
    scrolling, and the terminal stops drawing by itself once it is off screen. */
export default function TerminalBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {/* Dimmed because the glyphs share the crimson of the text above them. */}
      <div className="sticky top-0 h-svh opacity-35">
        <FaultyTerminal
          tint="#801a23"
          glyphs="blocks"
          scale={1.5}
          digitSize={1.2}
          timeScale={0.5}
          brightness={0.75}
          glow={0.5}
          persistence={0.5}
          mouseStrength={0.5}
          mouseGlow={0.6}
          curvature={0.1}
          vignette={0.25}
          clickEffect="glitch"
          mouseReact={false}
        />
      </div>
      {/* Blends into the black at the bottom of the hero. */}
      <div className="absolute inset-x-0 top-0 h-60 bg-linear-to-b from-ink to-transparent" />
    </div>
  );
}
