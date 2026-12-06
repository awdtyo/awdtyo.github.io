import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Research } from "./components/Research";
import { Stack } from "./components/Stack";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { EllipticalGalaxyBackground } from "./components/galaxy";
import { useReducedMotion } from "./hooks/useReducedMotion";

function App() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <EllipticalGalaxyBackground prefersReducedMotion={prefersReducedMotion} />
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