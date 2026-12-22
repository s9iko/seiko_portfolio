import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Intro />
        <Projects />
        {/* One anchor for both, so "About Me" stays active through the timeline. */}
        <div id="about" className="scroll-mt-10 mx-auto max-w-content px-5 pt-16 pb-20 sm:pt-22 sm:pb-26">
          <About />
          <Experience />
        </div>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
