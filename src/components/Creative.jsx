import { useEffect, useState } from 'react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { creative } from '../data/content';
import contributions from '../data/contributions.json';

function since(iso) {
  let s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  const days = Math.floor(s / 86400); s %= 86400;
  return { days, h: Math.floor(s / 3600), m: Math.floor(s / 60) % 60, s: s % 60 };
}

// Digits roll like an arcade counter (NumberFlow). It respects reduced motion on its own.
function CodeClock() {
  const [t, setT] = useState(() => since(creative.firstCode));
  useEffect(() => { const id = setInterval(() => setT(since(creative.firstCode)), 1000); return () => clearInterval(id); }, []);
  return (
    <div className="pix-box">
      <h3>Time since my first line of code</h3>
      <p className="pix-clock">
        <span><NumberFlow value={t.days} locales="en-US" /> days</span>
        <span aria-hidden="true">
          <NumberFlowGroup>
            <NumberFlow value={t.h} format={{ minimumIntegerDigits: 2 }} />:
            <NumberFlow value={t.m} format={{ minimumIntegerDigits: 2 }} digits={{ 1: { max: 5 } }} trend={1} />:
            <NumberFlow value={t.s} format={{ minimumIntegerDigits: 2 }} digits={{ 1: { max: 5 } }} trend={1} />
          </NumberFlowGroup>
        </span>
      </p>
    </div>
  );
}

function ContributionGrid() {
  const max = Math.max(1, ...contributions.weeks.flat());
  const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  return (
    <div className="pix-box">
      <h3>{contributions.total} GitHub contributions this year</h3>
      <div className="contrib" role="img" aria-label={`GitHub activity grid, ${contributions.total} contributions in the last year`}>
        {contributions.weeks.map((w, i) => (
          <div key={i} className="contrib__week">{w.map((n, j) => <span key={j} className={`contrib__day l${level(n)}`} />)}</div>
        ))}
      </div>
    </div>
  );
}

export default function Creative({ onUniverse }) {
  return (
    <section className="creative" id="creative" aria-labelledby="creative-title">
      <div className="wrap">
        <div className="creative__box">
          <h2 id="creative-title">My creative side</h2>
          <p className="creative__intro">The other half of me: games, AI art, photos and side experiments. It's also a whole world in the 3D version.</p>
          <div className="creative__grid">
            <CodeClock />
            <div className="pix-box">
              <h3>Right now</h3>
              <dl className="pix-now">
                {creative.now.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>
            {creative.showContributions && <ContributionGrid />}
          </div>
          <button type="button" className="btn-pixel" onClick={onUniverse}>Play the 3D version</button>
        </div>
      </div>
    </section>
  );
}
