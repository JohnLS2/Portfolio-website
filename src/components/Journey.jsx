import { journey, certificates } from '../data/content';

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

        {certificates.length > 0 && (
          <>
            <h3 className="certs__title">Certificates</h3>
            <ul className="certs">
              {certificates.map((c) => {
                const body = (
                  <>
                    <strong>{c.title}</strong>
                    <span>{c.year ? `${c.issuer}, ${c.year}` : c.issuer}</span>
                  </>
                );
                // Only certificates with a proof link are clickable.
                return (
                  <li key={c.title}>
                    {c.url
                      ? <a className="certs__card" href={c.url} target="_blank" rel="noopener">{body}</a>
                      : <div className="certs__card">{body}</div>}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
