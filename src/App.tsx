import { useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Research } from "./components/Research";
import { Stack } from "./components/Stack";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { RocketLaunchCaseStudy } from "./case-studies/rocket-launch/RocketLaunchCaseStudy";
import { CASE_STUDY_PATH } from "./case-studies/rocket-launch/content";

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

function App() {
  const isCaseStudy =
    normalizePath(window.location.pathname) === CASE_STUDY_PATH;

  useEffect(() => {
    if (isCaseStudy || !window.location.hash) return;

    let frame = 0;
    const id = decodeURIComponent(window.location.hash.slice(1));
    frame = window.requestAnimationFrame(() => {
      if (id === "home") {
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior: "auto" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isCaseStudy]);

  if (isCaseStudy) {
    return (
      <>
        <RocketLaunchCaseStudy />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Projects />
        <Experience />
        <Research />
        <Stack />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
