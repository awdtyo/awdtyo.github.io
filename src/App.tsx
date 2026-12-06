import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Research } from "./components/Research";
import { Stack } from "./components/Stack";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { CursorSpotlight } from "./components/CursorSpotlight";

function App() {
  return (
    <>
      <CursorSpotlight />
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