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
                ? <ZoomImage src={w.image} alt={w.imageAlt} title={w.name} className="row__thumb" />
                : <div className="row__thumb row__thumb--type" aria-hidden="true"><span>{w.name}</span></div>}
              <div className="row__body">
                <h3>{w.name} <span className="row__kind">{w.kind}</span></h3>
                <p>{w.summary}</p>
                <ul className="chips" aria-label="Built with">{w.stack.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              <div className="row__links">
                {w.live && <a href={w.live} target="_blank" rel="noopener">Visit site<span className="visually-hidden"> for {w.name}</span></a>}
                {w.code && <a href={w.code} target="_blank" rel="noopener">View code<span className="visually-hidden"> for {w.name}</span></a>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
