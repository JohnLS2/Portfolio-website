import { useState } from 'react';
import { profile } from '../data/content';

// John's companion (his own art) that lives in the galaxy card. It hides behind the card's top edge
// and rises over the top-right corner when the card is hovered or focused, then a thought cloud
// pops up above it inviting a click. Clicking the cloud opens the universe too.
// Decorative for screen readers: the card itself is the real button.
// The image and the cloud's words are set in content.js (profile.peekerImage, profile.peekerSays).
export default function Peeker({ onOpen }) {
  const [missing, setMissing] = useState(false);
  const [height, setHeight] = useState(null);
  if (!profile.peekerImage || missing) return null;
  return (
    <span className="peeker" aria-hidden="true" style={height ? { '--peek-h': `${height}px` } : undefined}>
      {profile.peekerSays && (
        <span className="peeker__cloud" onClick={onOpen}>{profile.peekerSays}</span>
      )}
      <span className="peeker__clip">
        {/* Its drawn height places the cloud just above its head, whatever image is used. */}
        <img src={profile.peekerImage} alt="" onLoad={(e) => setHeight(e.currentTarget.offsetHeight)} onError={() => setMissing(true)} />
      </span>
    </span>
  );
}
