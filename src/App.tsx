import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Research } from "./components/Research";
import { Stack } from "./components/Stack";
import { Writing } from "./components/Writing";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

function App() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Projects />
        <Experience />
        <Research />
        <Stack />
        <Writing />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;