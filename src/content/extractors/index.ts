import { extractYouTube } from './youtube'
import { extractFacebook } from './facebook'
import { extractStock } from './stock'
import { extractGeneric } from './generic'
import type { CapturedContent, SourceType } from '../../lib/types'

export function detectSourceType(url: string): SourceType {
  if (/youtube\.com|youtu\.be/.test(url)) return 'youtube'
  if (/facebook\.com|fb\.com/.test(url)) return 'facebook'
  if (/finance\.yahoo\.com|investing\.com|marketwatch\.com|tradingview\.com|cnbc\.com\/quotes/.test(url)) return 'stock'
  if (/developer\.|docs\.|github\.com|stackoverflow\.com|mdn\.web|devdocs\.io/.test(url)) return 'docs'
  if (/news\.|cnn\.com|bbc\.|reuters\.|theguardian\.|techcrunch\.|wired\.com|nytimes\./.test(url)) return 'news'
  return 'webpage'
}

export function extractPage(): CapturedContent {
  const url = window.location.href
  const type = detectSourceType(url)
  switch (type) {
    case 'youtube': return extractYouTube(url)
    case 'facebook': return extractFacebook(url)
    case 'stock': return extractStock(url)
    default: return extractGeneric(url, type)
  }
}

export function extractElement(el: Element): CapturedContent {
  const url = window.location.href
  const base = extractGeneric(url, detectSourceType(url))
  const rawText = ((el as HTMLElement).innerText ?? el.textContent ?? '').trim()
  return {
    ...base,
    rawText: rawText || base.rawText,
    selectedHtml: el.outerHTML,
    selector: buildSelector(el),
  }
}

function buildSelector(el: Element): string {
  const parts: string[] = []
  let cur: Element | null = el
  while (cur && cur !== document.body) {
    let seg = cur.tagName.toLowerCase()
    if (cur.id) {
      seg += `#${CSS.escape(cur.id)}`
      parts.unshift(seg)
      break
    }
    const siblings = cur.parentElement
      ? Array.from(cur.parentElement.children).filter((s) => s.tagName === cur!.tagName)
      : []
    if (siblings.length > 1) seg += `:nth-of-type(${siblings.indexOf(cur) + 1})`
    parts.unshift(seg)
    cur = cur.parentElement
  }
  return parts.join(' > ')
}
