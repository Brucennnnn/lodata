import type { CapturedContent } from '../../lib/types'

export function extractYouTube(url: string): CapturedContent {
  const ytData = (window as unknown as { ytInitialData?: Record<string, unknown> }).ytInitialData

  let title = document.title.replace(/ - YouTube$/, '')
  let channel = ''
  let description = ''
  let thumbnail = ''
  let duration = ''

  if (ytData) {
    try {
      const vd = deepFind(ytData, 'videoDetails') as Record<string, unknown> | undefined
      if (vd) {
        title = String(vd['title'] ?? title)
        channel = String(vd['author'] ?? '')
        description = String(vd['shortDescription'] ?? '').slice(0, 1000)
        const thumbs = (vd['thumbnail'] as { thumbnails?: { url: string }[] } | undefined)?.thumbnails
        thumbnail = thumbs?.at(-1)?.url ?? ''
        const secs = Number(vd['lengthSeconds'] ?? 0)
        if (secs) duration = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
      }
    } catch { /* ignore */ }
  }

  // DOM fallback
  if (!channel) {
    channel =
      document.querySelector<HTMLElement>('#channel-name .yt-formatted-string')?.innerText.trim() ??
      document.querySelector<HTMLElement>('#owner-name a')?.innerText.trim() ??
      document.querySelector<HTMLElement>('ytd-channel-name #text')?.innerText.trim() ??
      ''
  }

  const rawText = [
    title,
    channel && `Channel: ${channel}`,
    duration && `Duration: ${duration}`,
    description && `\nDescription:\n${description}`,
  ]
    .filter(Boolean)
    .join('\n')

  return {
    url,
    pageTitle: title,
    favicon: 'https://www.youtube.com/favicon.ico',
    sourceType: 'youtube',
    rawText,
    metadata: { author: channel, thumbnail, duration, description, siteName: 'YouTube' },
  }
}

function deepFind(obj: unknown, key: string): unknown {
  if (!obj || typeof obj !== 'object') return undefined
  if (key in (obj as Record<string, unknown>)) return (obj as Record<string, unknown>)[key]
  for (const v of Object.values(obj as Record<string, unknown>)) {
    const found = deepFind(v, key)
    if (found !== undefined) return found
  }
  return undefined
}
