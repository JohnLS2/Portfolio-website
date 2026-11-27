import { useState } from 'react';
import { profile } from '../data/content';

// John's companion (his own art) that lives in the galaxy card. It hides behind the card's top edge
// and rises over the top-right corner when the card is hovered or focused. Decorative only.
// The image is set in content.js (profile.peekerImage); if it's missing, nothing shows.
export default function Peeker() {
  const [missing, setMissing] = useState(false);
  if (!profile.peekerImage || missing) return null;
  return (
    <span className="peeker" aria-hidden="true">
      <span className="peeker__clip"><img src={profile.peekerImage} alt="" onError={() => setMissing(true)} /></span>
    </span>
  );
}
