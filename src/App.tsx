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
import { Archive } from "./components/Archive";
import { RocketLaunchCaseStudy } from "./case-studies/rocket-launch/RocketLaunchCaseStudy";
import { CASE_STUDY_PATH } from "./case-studies/rocket-launch/content";
import { SatQueryCaseStudy } from "./case-studies/satquery/SatQueryCaseStudy";
import { CASE_STUDY_PATH as SATQUERY_PATH } from "./case-studies/satquery/content";
import { TinyDiffusionCaseStudy } from "./case-studies/tiny-diffusion/TinyDiffusionCaseStudy";
import { CASE_STUDY_PATH as TINYDIFFUSION_PATH } from "./case-studies/tiny-diffusion/content";
import { MoonKnightCaseStudy } from "./case-studies/moonknight/MoonKnightCaseStudy";
import { CASE_STUDY_PATH as MOONKNIGHT_PATH } from "./case-studies/moonknight/content";
import { ArgusCaseStudy } from "./case-studies/argus/ArgusCaseStudy";
import { CASE_STUDY_PATH as ARGUS_PATH } from "./case-studies/argus/content";

const ARCHIVE_PATH = "/archive";

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

function App() {
  const path = normalizePath(window.location.pathname);
  const isArchive = path === ARCHIVE_PATH;
  const isRocketCaseStudy = path === CASE_STUDY_PATH;
  const isSatQueryCaseStudy = path === SATQUERY_PATH;
  const isTinyDiffusionCaseStudy = path === TINYDIFFUSION_PATH;
  const isMoonKnightCaseStudy = path === MOONKNIGHT_PATH;
  const isArgusCaseStudy = path === ARGUS_PATH;
  const isCaseStudy =
    isRocketCaseStudy ||
    isSatQueryCaseStudy ||
    isTinyDiffusionCaseStudy ||
    isMoonKnightCaseStudy ||
    isArgusCaseStudy;

  useEffect(() => {
    if (isCaseStudy || isArchive || !window.location.hash) return;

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
  }, [isCaseStudy, isArchive]);

  if (isArchive) {
    return (
      <>
        <Archive />
        <Footer />
      </>
    );
  }

  if (isRocketCaseStudy) {
    return (
      <>
        <RocketLaunchCaseStudy />
        <Footer />
      </>
    );
  }

  if (isSatQueryCaseStudy) {
    return (
      <>
        <SatQueryCaseStudy />
        <Footer />
      </>
    );
  }

  if (isTinyDiffusionCaseStudy) {
    return (
      <>
        <TinyDiffusionCaseStudy />
        <Footer />
      </>
    );
  }

  if (isMoonKnightCaseStudy) {
    return (
      <>
        <MoonKnightCaseStudy />
        <Footer />
      </>
    );
  }

  if (isArgusCaseStudy) {
    return (
      <>
        <ArgusCaseStudy />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="homepage-main">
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
