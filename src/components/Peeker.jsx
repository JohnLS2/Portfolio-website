// An original little void ghost that lives in the galaxy card. It hides behind the card's top edge
// and peeks over the top-right corner when the card is hovered or focused. Decorative only.
export default function Peeker() {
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
        {/* eyes, glancing down at the card */}
        <g className="peeker__eyes">
          <ellipse cx="45" cy="64" rx="9" ry="11" fill="#F4EFFF" />
          <ellipse cx="75" cy="64" rx="9" ry="11" fill="#F4EFFF" />
          <circle cx="43" cy="68" r="5" fill="#1A0B38" />
          <circle cx="73" cy="68" r="5" fill="#1A0B38" />
          <circle cx="45" cy="66" r="1.6" fill="#FFFFFF" />
          <circle cx="75" cy="66" r="1.6" fill="#FFFFFF" />
        </g>
        {/* sunglasses: drop onto the face a moment after it peeks up */}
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
