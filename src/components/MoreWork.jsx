import { otherWork } from '../data/content';
import ZoomImage from './ZoomImage';

export function MoreWork() {
  return (
    <section className="section" id="more-work" aria-labelledby="more-title">
      <div className="wrap">
        <div className="section-head"><h2 id="more-title">More work</h2></div>
        <ul className="rows">
          {otherWork.map((w) => (
            <li key={w.name} className="row">
              {w.image
                ? <ZoomImage src={w.image} thumb={w.thumb} alt={w.imageAlt} title={w.name} className="row__thumb" />
                : <div className="row__thumb row__thumb--type" aria-hidden="true"><span>{w.name}</span></div>}
              <div className="row__body">
                <h3>{w.name} <span className="row__kind">{w.kind}</span></h3>
                <p>{w.summary}</p>
                <ul className="chips" aria-label="Built with">{w.stack.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              {/* One arrow button: the live site when there is one, otherwise the code. */}
              {(w.live || w.code) && (
                <a
                  className="row__go"
                  href={w.live || w.code}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${w.live ? 'Visit the site' : 'View the code'} for ${w.name}`}
                  title={w.live ? 'Visit site' : 'View code'}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
