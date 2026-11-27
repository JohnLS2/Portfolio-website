import { certificates } from '../data/content';
import ZoomImage from './ZoomImage';

// Course and training certificates, each shown as a thumbnail that opens full size.
export default function Certificates() {
  if (certificates.length === 0) return null;
  return (
    <section className="section" id="certificates" aria-labelledby="certificates-title">
      <div className="wrap">
        <div className="section-head"><h2 id="certificates-title">Certificates</h2></div>
        <ul className="certs">
          {certificates.map((c) => (
            <li key={c.title} className="certs__card">
              {c.image && <ZoomImage src={c.image} thumb={c.thumb} alt={`Certificate: ${c.title}, ${c.issuer}`} title={c.title} className="certs__shot" />}
              <strong>{c.title}</strong>
              <span>{c.date ? `${c.issuer}, ${c.date}` : c.issuer}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
