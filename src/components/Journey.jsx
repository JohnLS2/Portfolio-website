import { journey } from '../data/content';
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
      </div>
    </section>
  );
}
