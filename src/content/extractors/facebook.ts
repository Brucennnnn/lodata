import type { CapturedContent } from '../../lib/types'

export function extractFacebook(url: string): CapturedContent {
  const postText =
    document.querySelector<HTMLElement>('[data-ad-comet-preview="message"] span')?.innerText.trim() ??
    document.querySelector<HTMLElement>('[data-testid="post_message"] span')?.innerText.trim() ??
    document.querySelector<HTMLElement>('[role="article"] [dir="auto"]')?.innerText.trim() ??
    ''

  const author =
    document.querySelector<HTMLElement>('h1 a, h2 a, h3 a')?.innerText.trim() ??
    document.querySelector<HTMLElement>('[data-testid="story-subtitle"] a')?.innerText.trim() ??
    ''

  const time =
    document.querySelector<HTMLElement>('abbr[data-utime]')?.getAttribute('title') ??
    document.querySelector<HTMLElement>('[data-testid="story-subtitle"] abbr')?.innerText.trim() ??
    ''

  const rawText = [author && `${author}:`, postText || document.body.innerText.slice(0, 5000)]
    .filter(Boolean)
    .join('\n\n')

  return {
    url,
    pageTitle: document.title || 'Facebook Post',
    favicon: 'https://www.facebook.com/favicon.ico',
    sourceType: 'facebook',
    rawText,
    metadata: { author, publishedAt: time, siteName: 'Facebook' },
  }
}
