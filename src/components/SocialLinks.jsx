import { siGithub } from 'simple-icons';
import { profile } from '../data/content';

// Simple Icons no longer ships LinkedIn's mark (LinkedIn asked for it to be removed), so it's drawn here.
const LINKEDIN = {
  hex: '0A66C2',
  path: 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
};
// An envelope, in the site's accent purple on hover.
const EMAIL = {
  hex: 'B996FF',
  path: 'M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 2v.4l9 5.6 9-5.6V6H3zm18 2.75-8.47 5.27a1 1 0 0 1-1.06 0L3 8.75V18h18V8.75z',
};
const ICONS = { GitHub: siGithub, LinkedIn: LINKEDIN, Email: EMAIL };

// Near-black brand colours (GitHub) would vanish on the dark theme: use the text colour instead.
const brand = (hex) => (hex === '181717' ? 'var(--ink)' : `#${hex}`);

// iconOnly: logos without names (the hero); the name stays as a tooltip and for screen readers.
export default function SocialLinks({ className, iconOnly }) {
  return (
    <ul className={`socials ${className || ''}`}>
      {profile.socials.map((s) => {
        const icon = ICONS[s.label];
        return (
          <li key={s.label}>
            <a href={s.url} {...(s.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener' })} aria-label={iconOnly ? s.label : undefined} title={iconOnly ? s.label : undefined} style={icon ? { '--brand': brand(icon.hex) } : undefined}>
              {icon && <svg viewBox="0 0 24 24" width={iconOnly ? 20 : 18} height={iconOnly ? 20 : 18} aria-hidden="true"><path d={icon.path} /></svg>}
              {!iconOnly && <span>{s.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
