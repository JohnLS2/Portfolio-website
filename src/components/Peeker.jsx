import { useState } from 'react';
import { profile } from '../data/content';

// An original little void ghost that lives in the galaxy card. It hides behind the card's top edge
// and peeks over the top-right corner when the card is hovered or focused. Decorative only.
export default function Peeker() {
  const [missing, setMissing] = useState(false);
  // A supplied image replaces the ghost: it rises from behind the card's top edge, in front of the card.
  // If the file isn't there, fall back to the ghost.
  if (profile.peekerImage && !missing) {
    return (
      <span className="peeker peeker--image" aria-hidden="true">
        <span className="peeker__clip"><img src={profile.peekerImage} alt="" onError={() => setMissing(true)} /></span>
      </span>
    );
  }
  return (
    <span className="peeker" aria-hidden="true">
      <svg className="peeker__body" viewBox="0 0 120 104">
        <defs>
          <radialGradient id="peeker-fill" cx="0.38" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#8E74F0" />
            <stop offset="0.55" stopColor="#5B45B8" />
            <stop offset="1" stopColor="#35277A" />
          </radialGradient>
        </defs>
        {/* antenna with a pink star, a nod to the galaxy */}
        <path d="M60 30 C 60 20, 66 16, 70 10" fill="none" stroke="#5B45B8" strokeWidth="4" strokeLinecap="round" />
        <path className="peeker__star" d="M71 1 L73 7 L79 9 L73 11 L71 17 L69 11 L63 9 L69 7 Z" fill="#FF8BD8" />
        {/* soft rounded ears */}
        <ellipse cx="27" cy="44" rx="11" ry="15" transform="rotate(-24 27 44)" fill="#4A379C" />
        <ellipse cx="93" cy="44" rx="11" ry="15" transform="rotate(24 93 44)" fill="#4A379C" />
        {/* head */}
        <ellipse cx="60" cy="68" rx="44" ry="38" fill="url(#peeker-fill)" />
        <ellipse cx="44" cy="46" rx="12" ry="6" fill="#FFFFFF" opacity="0.18" />
        {/* sly, glowing eyes with sharp brows */}
        <g className="peeker__eyes">
          <path d="M29 60 Q41 57 54 67 Q44 77 33 71 Z" fill="#FF3D6E" />
          <path d="M91 60 Q79 57 66 67 Q76 77 87 71 Z" fill="#FF3D6E" />
          <path d="M31 61.5 Q41 59.5 50 66" fill="none" stroke="#FFC2D3" strokeWidth="1.4" opacity="0.8" />
          <path d="M89 61.5 Q79 59.5 70 66" fill="none" stroke="#FFC2D3" strokeWidth="1.4" opacity="0.8" />
          <ellipse cx="45" cy="67" rx="2.2" ry="4" fill="#1A0B38" />
          <ellipse cx="75" cy="67" rx="2.2" ry="4" fill="#1A0B38" />
          <path d="M27 54 L54 61" stroke="#1A0B38" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M93 54 L66 61" stroke="#1A0B38" strokeWidth="4.5" strokeLinecap="round" />
        </g>
        {/* sunglasses: drop in and rest pushed up on the forehead */}
        <g className="peeker__shades">
          <path d="M28 58 H92" stroke="#0B0614" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M30 57 H56 Q57 76 43 76 Q30 76 30 62 Z" fill="#0B0614" />
          <path d="M64 57 H90 V62 Q90 76 77 76 Q63 76 64 57 Z" fill="#0B0614" />
          <path d="M35 61 L41 61 L36 69 Z" fill="#FFFFFF" opacity="0.5" />
          <path d="M69 61 L75 61 L70 69 Z" fill="#FFFFFF" opacity="0.5" />
        </g>
        {/* rosy cheeks and a cocky smirk */}
        <ellipse cx="33" cy="82" rx="6" ry="3.5" fill="#FF8BD8" opacity="0.55" />
        <ellipse cx="87" cy="82" rx="6" ry="3.5" fill="#FF8BD8" opacity="0.55" />
        <path d="M50 85 Q62 93 72 81" fill="none" stroke="#1A0B38" strokeWidth="3" strokeLinecap="round" />
        <path d="M63 88.6 L65 93 L67.4 87.4 Z" fill="#F4EFFF" />
      </svg>
      {/* little hands gripping the card's edge, drawn in front of it */}
      <svg className="peeker__hands" viewBox="0 0 120 20">
        <g fill="#5B45B8" stroke="#35277A" strokeWidth="1.5">
          <rect x="18" y="2" width="24" height="15" rx="7.5" />
          <rect x="78" y="2" width="24" height="15" rx="7.5" />
        </g>
        <g stroke="#35277A" strokeWidth="1.5" strokeLinecap="round">
          <path d="M26 9 V16 M34 9 V16" />
          <path d="M86 9 V16 M94 9 V16" />
        </g>
      </svg>
    </span>
  );
}
