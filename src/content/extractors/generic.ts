import type { CapturedContent, NoteMetadata, SourceType } from '../../lib/types'

export function extractGeneric(url: string, sourceType: SourceType): CapturedContent {
  return {
    url,
    pageTitle: document.title,
    favicon: getFavicon(),
    sourceType,
    rawText: extractMainText(),
    metadata: extractMeta(),
  }
}

function extractMeta(): NoteMetadata {
  const og = (prop: string) =>
    (document.querySelector(`meta[property="${prop}"]`) as HTMLMetaElement | null)?.content ?? ''
  const name = (n: string) =>
    (document.querySelector(`meta[name="${n}"]`) as HTMLMetaElement | null)?.content ?? ''

  return {
    description: og('og:description') || name('description'),
    thumbnail: og('og:image'),
    author: name('author') || og('article:author'),
    publishedAt: og('article:published_time') || name('publish_date'),
    siteName: og('og:site_name'),
  }
}

function extractMainText(): string {
  const selectors = [
    'article',
    'main',
    '[role="main"]',
    '.post-content',
    '.article-body',
    '.entry-content',
    '.content-body',
    '.article-content',
    '#content',
  ]

  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel)
    if (el) {
      const text = el.innerText?.trim() ?? ''
      if (text.length > 200) return text.slice(0, 12000)
    }
  }

  return document.body.innerText?.slice(0, 12000) ?? ''
}

function getFavicon(): string {
  const link =
    document.querySelector<HTMLLinkElement>('link[rel~="icon"]') ??
    document.querySelector<HTMLLinkElement>('link[rel="shortcut icon"]')
  if (link?.href) return link.href
  return `https://www.google.com/s2/favicons?domain=${window.location.hostname}&sz=32`
}
