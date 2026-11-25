import { Toaster, toast } from 'sonner';
import ConstellationSky from './components/ConstellationSky';
import Nav from './components/Nav';
import Hero from './components/Hero';
import JobAccess from './components/JobAccess';
import { MoreWork } from './components/MoreWork';
import StackConstellations from './components/StackConstellations';
import Journey from './components/Journey';
import Creative from './components/Creative';
import Contact from './components/Contact';
import { profile } from './data/content';
import { useTheme } from './hooks/useTheme';
import './App.css';

const YEAR = new Date().getFullYear();

// The 3D universe is the next build step; until then, say so plainly.
const openUniverse = () => toast('The 3D universe is still being built. Everything is on this page for now.', { id: 'universe' });

export default function App() {
  const [theme] = useTheme();
  return (
    <>
      <ConstellationSky />
      <a className="skip-link" href="#work">Skip to work</a>
      <Nav />
      <main>
        <Hero onUniverse={openUniverse} />
        <JobAccess />
        <MoreWork />
        <StackConstellations />
        <Journey />
        <Creative onUniverse={openUniverse} />
        <Contact />
      </main>
      <footer className="footer wrap">
        <p>© {YEAR} {profile.name}</p>
        <a href="#top">Back to top</a>
      </footer>
      <Toaster theme={theme} position="bottom-center" />
    </>
  );
}
