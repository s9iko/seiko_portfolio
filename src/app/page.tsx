import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {/* One anchor for both, so "About Me" stays active through the timeline. */}
        <div id="about" className="scroll-mt-10 mx-auto max-w-content px-5 pt-16 pb-20 sm:pb-24">
          <About />
          <Experience />
        </div>
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
