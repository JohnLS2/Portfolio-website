import { profile } from '../data/content';
import ThemeToggle from './ThemeToggle';
import { LOGO_PATH } from './logo-path';
import { ScrollBar } from './Roadmap';

const LINKS = [
  ['#about', 'About'],
  ['#work', 'Work'],
  ['#stack', 'Stack'],
  ['#journey', 'Journey'],
  ['#certificates', 'Certificates'],
  ['#contact', 'Contact'],
];

export default function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav__inner">
        <a className="nav__name" href="#top">
          <svg className="nav__logo" viewBox="83 -32 614 614" aria-hidden="true"><rect x="83" y="-32" width="614" height="614" /><path fillRule="evenodd" d={LOGO_PATH} /></svg>
          {profile.name}
        </a>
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
