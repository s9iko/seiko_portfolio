import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import TerminalBackdrop from "@/components/TerminalBackdrop";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {/* Everything below the hero scrolls over the animated terminal. */}
        <div className="relative">
          <TerminalBackdrop />
          <div className="relative">
            <Intro />
            <Projects />
            {/* One anchor for both, so "About Me" stays active through the timeline. */}
            <div id="about" className="scroll-mt-10 mx-auto max-w-content page-gutter pt-16 pb-20 sm:pt-22 sm:pb-26">
              <About />
              <Experience />
            </div>
            <Contact />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
