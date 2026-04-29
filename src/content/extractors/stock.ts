import type { CapturedContent } from '../../lib/types'

export function extractStock(url: string): CapturedContent {
  let ticker = ''
  let price = ''
  let change = ''

  if (url.includes('finance.yahoo.com')) {
    ticker = document.querySelector('[data-symbol]')?.getAttribute('data-symbol') ?? ''
    price =
      document.querySelector<HTMLElement>('[data-field="regularMarketPrice"]')?.innerText.trim() ??
      document.querySelector<HTMLElement>('fin-streamer[data-field="regularMarketPrice"]')?.getAttribute('value') ??
      ''
    change =
      document.querySelector<HTMLElement>('[data-field="regularMarketChangePercent"]')?.innerText.trim() ?? ''
  }

  if (!ticker) {
    const m = document.title.match(/\(([A-Z]{1,5})\)/)
    ticker = m?.[1] ?? document.title.match(/^([A-Z]{1,5}) /)?.[1] ?? ''
  }

  if (!price) {
    price =
      document.querySelector<HTMLElement>('.price, [class*="priceSection"] [class*="price"]')?.innerText.trim() ?? ''
  }

  const rawText = [
    ticker && `${ticker}: ${price}`,
    change && `Change: ${change}`,
    '',
    document.body.innerText.slice(0, 3000),
  ]
    .filter((l) => l !== undefined)
    .join('\n')

  return {
    url,
    pageTitle: document.title,
    favicon: `https://www.google.com/s2/favicons?domain=${window.location.hostname}&sz=32`,
    sourceType: 'stock',
    rawText,
    metadata: { ticker, price, description: change ? `Change: ${change}` : undefined },
  }
}
