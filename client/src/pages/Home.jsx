import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import CertificateGallery from '../components/certificates/CertificateGallery';
import Education from '../components/Education';
import ResumeSection from '../components/ResumeSection';
import Contact from '../components/Contact';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';

export default function Home() {
  const loc = useLocation();
  useEffect(() => {
    document.title = 'Vivekanandhan S. — Aspiring Software Developer';
    if (loc.hash) {
      const id = loc.hash.slice(1);
      const t = setTimeout(
        () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
        80,
      );
      return () => clearTimeout(t);
    }
  }, [loc.hash]);

  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <section id="certificates" className="scroll-mt-24 bg-[#050d10]/60 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow="Achievements"
            title="Verified"
            accent="Certificates"
            description="A live, database-driven catalog — search, filter and preview my published certificates. Nothing here is hardcoded."
          />
          <Reveal><CertificateGallery embedded /></Reveal>
        </div>
      </section>
      <Education />
      <ResumeSection />
      <Contact />
    </>
  );
}
