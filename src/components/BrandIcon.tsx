import { siApple, siFacebook, siGithub, siInstagram, siTiktok, siX, siYoutube } from 'simple-icons'
import { PlayGlyph } from './GooglePlayBadge'

/** A Simple Icons logo (24x24 path); black logos take the text colour so they show in dark mode. */
function Simple({ icon }: { icon: { path: string; hex: string } }) {
  const fill = icon.hex === '000000' || icon.hex === '181717' ? 'currentColor' : `#${icon.hex}`
  return (
    <svg className="inline-block h-4 w-4 shrink-0" viewBox="0 0 24 24" fill={fill} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  )
}

/** Small brand marks for the footer's links, like AppAgg's "Follow us" column (owner, 2026-12-10). */
export function BrandIcon({ name }: { name: string }) {
  const box = 'inline-block h-4 w-4 shrink-0'
  switch (name) {
    case 'Google Play':
      return <span className={`${box} flex items-center justify-center`}><PlayGlyph size={13} /></span>
    case 'Microsoft Store':
      return (
        <svg className={box} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1" y="1" width="6.5" height="6.5" fill="#f25022" />
          <rect x="8.5" y="1" width="6.5" height="6.5" fill="#7fba00" />
          <rect x="1" y="8.5" width="6.5" height="6.5" fill="#00a4ef" />
          <rect x="8.5" y="8.5" width="6.5" height="6.5" fill="#ffb900" />
        </svg>
      )
    case 'Mac':
      return <Simple icon={siApple} />
    case 'YouTube':
      return <Simple icon={siYoutube} />
    case 'Instagram':
      return <Simple icon={siInstagram} />
    case 'Facebook':
      return <Simple icon={siFacebook} />
    case 'TikTok':
      return <Simple icon={siTiktok} />
    case 'LinkedIn':
      return (
        <svg className={box} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="0.5" y="0.5" width="15" height="15" rx="2" fill="#0a66c2" />
          <circle cx="4.6" cy="4.5" r="1.1" fill="#fff" />
          <path d="M3.7 6.5h1.8v6H3.7zM7 6.5h1.7v.9c.3-.5.9-1.1 2-1.1 1.6 0 2.2 1 2.2 2.6v3.6h-1.8V9.3c0-.8-.2-1.4-1-1.4s-1.2.6-1.2 1.4v3.2H7z" fill="#fff" />
        </svg>
      )
    case 'X (Twitter)':
      return <Simple icon={siX} />
    case 'GitHub':
      return <Simple icon={siGithub} />
    default:
      return null
  }
}
