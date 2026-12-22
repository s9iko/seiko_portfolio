import Image from "next/image";
import CrowHero from "./crow-hero/CrowHero";
import LightRays from "./light-rays/LightRays";

export default function Hero() {
  return (
    <section id="home" className="relative">
      {/* CrowHero pins itself while scrolling. This layer spans the whole pinned
          distance, and the sticky child keeps the backdrop in view within it. */}
      <div aria-hidden="true" className="absolute inset-0">
        <div className="sticky top-0 h-svh overflow-hidden">
          <Image src="/images/hero-bg.jpeg" alt="" fill preload sizes="100vw" className="object-cover" />
          <div className="absolute inset-0">
            <LightRays
              raysOrigin="top-center"
              raysColor="#801a23"
              raysSpeed={1}
              lightSpread={0.5}
              rayLength={3}
              glow={0.6}
              haze={0.25}
              followMouse
              mouseInfluence={0.1}
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-ink" />
        </div>
      </div>
      {/* Lowers the canvas so the portrait clears the navbar, and softens its top edge
          so crows are not cut off in a straight line. */}
      <div className="relative [&_canvas]:top-auto! [&_canvas]:h-[84%]! [&_canvas]:mask-[linear-gradient(transparent,#000_7%)]">
        <CrowHero />
      </div>
    </section>
  );
}
