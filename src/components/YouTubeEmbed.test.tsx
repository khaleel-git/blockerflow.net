import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { YouTubeEmbed, youtubeId } from './YouTubeEmbed'

describe('YouTubeEmbed', () => {
  it('reads the id from watch and short links', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=oavC1IW7quw')).toBe('oavC1IW7quw')
    expect(youtubeId('https://youtu.be/oavC1IW7quw')).toBe('oavC1IW7quw')
  })

  it('loads nothing from YouTube until play is pressed', () => {
    const { container } = render(<YouTubeEmbed video="covenantAlt" />)
    expect(container.querySelector('iframe')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /play on youtube/i }))
    expect(container.querySelector('iframe')?.getAttribute('src')).toContain('youtube-nocookie.com/embed/oavC1IW7quw')
  })
})
