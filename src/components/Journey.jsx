import { journey, certificates } from '../data/content';
import ZoomImage from './ZoomImage';
import Coin from './Coin';

export default function Journey() {
  return (
    <section className="section" id="journey" aria-labelledby="journey-title">
      <div className="wrap">
        <div className="section-head"><h2 id="journey-title">Journey</h2></div>
        <ol className="journey">
          {journey.map((j) => (
            <li key={j.title} className="journey__item">
              <span className="journey__when">{j.when}</span>
              <div>
                <h3>{j.title}</h3>
                {j.detail && <p>{j.detail}</p>}
              </div>
            </li>
          ))}
        </ol>
        <Coin id="journey" className="coin--end" />

        {certificates.length > 0 && (
          <>
            <h3 className="certs__title">Certificates</h3>
            <ul className="certs">
              {certificates.map((c) => (
                <li key={c.title} className="certs__card">
                  {/* The certificate itself: click to see it full size. */}
                  {c.image && <ZoomImage src={c.image} thumb={c.thumb} alt={`Certificate: ${c.title}, ${c.issuer}`} title={c.title} className="certs__shot" />}
                  <strong>{c.title}</strong>
                  <span>{c.date ? `${c.issuer}, ${c.date}` : c.issuer}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
