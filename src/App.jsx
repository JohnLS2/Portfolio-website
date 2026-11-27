import { Suspense, useEffect } from 'react';
import { Toaster } from 'sonner';
import ConstellationSky from './components/ConstellationSky';
import Nav from './components/Nav';
import Roadmap from './components/Roadmap';
import Hero from './components/Hero';
import About from './components/About';
import JobAccess from './components/JobAccess';
import { MoreWork } from './components/MoreWork';
import StackConstellations from './components/StackConstellations';
import Journey from './components/Journey';
import Certificates from './components/Certificates';
import Contact from './components/Contact';
import Coin from './components/Coin';
import { profile } from './data/content';
import { useTheme } from './hooks/useTheme';
import { Universe, preloadUniverse, useUniverse } from './universe/useUniverse';
import './App.css';

const YEAR = new Date().getFullYear();

export default function App() {
  const [theme] = useTheme();
  const universe = useUniverse();

  // On laptops, fetch the 3D code quietly once the page is idle, so entering feels instant.
  // Phones fetch it only when the visitor heads for it.
  useEffect(() => {
    if (window.innerWidth < 1024 || navigator.connection?.saveData) return undefined;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 2500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => preloadUniverse(), { timeout: 6000 });
    return () => cancel(id);
  }, []);

  return (
    <>
      <div className="site" inert={universe.hidden || undefined} aria-hidden={universe.hidden || undefined}>
        <ConstellationSky />
        <a className="skip-link" href="#work">Skip to work</a>
        <Nav />
        <Roadmap />
        <main>
          <Hero onUniverse={() => universe.open()} onPreload={preloadUniverse} />
          <About />
          <JobAccess />
          <MoreWork />
          <StackConstellations />
          <Journey />
          <Certificates />
          <Contact />
        </main>
        <footer className="footer wrap">
          <p>© {YEAR} {profile.name}</p>
          <Coin id="footer" />
          <a href="#top">Back to top</a>
        </footer>
      </div>
      {universe.stage && (
        <Suspense fallback={null}>
          <Universe stage={universe.stage} onExitRequest={universe.requestClose} onLeft={universe.left} />
        </Suspense>
      )}
      <Toaster theme={universe.stage ? 'dark' : theme} position="bottom-center" />
    </>
  );
}
