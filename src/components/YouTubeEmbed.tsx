import { useState } from 'react'
import { VIDEOS, type VideoKey } from '../seo/videos'

/** The 11 character id from a youtube.com/watch?v= or youtu.be link. */
export function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/)
  return m ? m[1] : null
}

interface YouTubeEmbedProps {
  video: VideoKey
  caption?: string
  className?: string
}

/**
 * The video from the Blockerflow YouTube channel. Until the visitor presses play it is only our own
 * poster and a button, so the page loads nothing from YouTube and sets no cookies; pressing play swaps
 * in the youtube-nocookie player, already playing, and the view counts on YouTube.
 */
export function YouTubeEmbed({ video, caption, className = '' }: YouTubeEmbedProps) {
  const info = VIDEOS[video]
  const id = info.youtube ? youtubeId(info.youtube) : null
  const [playing, setPlaying] = useState(false)
  if (!id) return null
  return (
    <figure className={`mx-auto w-full max-w-2xl ${className}`}>
      <div className="relative overflow-hidden rounded-2xl bg-ink shadow-lg" style={{ aspectRatio: '16 / 9' }}>
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={info.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Play on YouTube: ${info.name}`}
          >
            <img src={info.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="flex h-16 w-24 items-center justify-center rounded-2xl bg-[#FF0000] shadow-xl transition group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 fill-white" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
            <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
              {Math.floor(info.durationSeconds / 60)}:{String(info.durationSeconds % 60).padStart(2, '0')} · YouTube
            </span>
          </button>
        )}
      </div>
      {caption && <figcaption className="mt-3 text-center text-sm text-ink-muted">{caption}</figcaption>}
      <p className="mt-2 text-center text-sm">
        <a href={info.youtube} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
          Watch on YouTube
        </a>
      </p>
    </figure>
  )
}
