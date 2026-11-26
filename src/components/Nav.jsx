import { profile } from '../data/content';
import ThemeToggle from './ThemeToggle';
import { ScrollBar } from './Roadmap';

const LINKS = [
  ['#about', 'About'],
  ['#work', 'Work'],
  ['#stack', 'Stack'],
  ['#journey', 'Journey'],
  ['#contact', 'Contact'],
];

export default function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav__inner">
        <a className="nav__name" href="#top">{profile.name}</a>
        <nav aria-label="Sections">
          <ul className="nav__links">
            {LINKS.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
          </ul>
        </nav>
        <div className="nav__actions">
          {profile.resumeUrl && <a className="btn nav__resume" href={profile.resumeUrl} target="_blank" rel="noopener">Résumé</a>}
          <ThemeToggle />
        </div>
      </div>
      <ScrollBar />
    </header>
  );
}
