import { toast } from 'sonner';
import { COIN_TOTAL, collectCoin, useCoins } from '../lib/coins';
import { sfx } from '../lib/sfx';

// A small spinning pixel coin, tucked somewhere on the page. Click it to collect it.
const ROWS = ['..oooo..', '.oyyyyo.', 'oywyyydo', 'oywyyydo', 'oyyyyydo', 'oyyyyydo', '.oydddo.', '..oooo..'];
const FILL = { o: '#7A4A00', y: '#FFD23F', w: '#FFF6E0', d: '#E0A800' };

export function PixelCoin({ size = 18 }) {
  return (
    <svg viewBox="0 0 8 8" width={size} height={size} aria-hidden="true" shapeRendering="crispEdges">
      {ROWS.flatMap((r, y) => [...r].map((c, x) => (FILL[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={FILL[c]} /> : null)))}
    </svg>
  );
}

export default function Coin({ id, className = '' }) {
  const found = useCoins();
  if (found.has(id)) return null;
  const take = () => {
    const n = collectCoin(id);
    sfx.coin();
    toast(n === COIN_TOTAL
      ? `All ${COIN_TOTAL} coins found! A bonus stage just unlocked in the creative world.`
      : `Coin found! ${n} of ${COIN_TOTAL}.`, { id: 'coin' });
  };
  return (
    <button type="button" className={`coin ${className}`} onClick={take} aria-label="Hidden coin. Collect it" title="?">
      <span className="coin__spin"><PixelCoin /></span>
    </button>
  );
}
