import { extractElement } from './extractors'

let active = false
let overlay: HTMLDivElement | null = null
let toolbar: HTMLDivElement | null = null
let lastTarget: Element | null = null

export function activatePicker() {
  if (active) return
  active = true

  overlay = makeOverlay()
  toolbar = makeToolbar()
  document.body.appendChild(overlay)
  document.body.appendChild(toolbar)

  document.addEventListener('mouseover', onOver, true)
  document.addEventListener('click', onClick, true)
  document.addEventListener('keydown', onKey, true)
}

export function deactivatePicker() {
  if (!active) return
  active = false
  document.removeEventListener('mouseover', onOver, true)
  document.removeEventListener('click', onClick, true)
  document.removeEventListener('keydown', onKey, true)
  overlay?.remove()
  toolbar?.remove()
  overlay = null
  toolbar = null
  lastTarget = null
}

function onOver(e: MouseEvent) {
  const t = e.target as Element
  if (isInternal(t)) return
  lastTarget = t

  const r = t.getBoundingClientRect()
  const scrollX = window.scrollX
  const scrollY = window.scrollY

  if (overlay) {
    Object.assign(overlay.style, {
      top: `${r.top + scrollY}px`,
      left: `${r.left + scrollX}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      display: 'block',
    })
  }

  if (toolbar) {
    const top = Math.max(scrollY + 4, r.top + scrollY - 44)
    Object.assign(toolbar.style, {
      top: `${top}px`,
      left: `${r.left + scrollX}px`,
      display: 'flex',
    })
  }
}

function onClick(e: MouseEvent) {
  const t = e.target as Element
  if (isInternal(t)) return

  e.preventDefault()
  e.stopPropagation()

  if (lastTarget) {
    const content = extractElement(lastTarget)
    chrome.runtime.sendMessage({ action: 'ELEMENT_CAPTURED', payload: content })
    deactivatePicker()
    showToast('✓ Saved to Loadata')
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') deactivatePicker()
}

function isInternal(el: Element): boolean {
  return (
    el.id === '__lodata_overlay__' ||
    el.id === '__lodata_toolbar__' ||
    !!el.closest('#__lodata_overlay__') ||
    !!el.closest('#__lodata_toolbar__')
  )
}

function makeOverlay(): HTMLDivElement {
  const el = document.createElement('div')
  el.id = '__lodata_overlay__'
  Object.assign(el.style, {
    position: 'absolute',
    display: 'none',
    pointerEvents: 'none',
    zIndex: '2147483646',
    border: '2px solid #6366f1',
    backgroundColor: 'rgba(99,102,241,0.08)',
    borderRadius: '4px',
    transition: 'top 0.08s,left 0.08s,width 0.08s,height 0.08s',
    boxSizing: 'border-box',
  })
  return el
}

function makeToolbar(): HTMLDivElement {
  const el = document.createElement('div')
  el.id = '__lodata_toolbar__'
  Object.assign(el.style, {
    position: 'absolute',
    display: 'none',
    alignItems: 'center',
    gap: '8px',
    zIndex: '2147483647',
    background: '#1e1b4b',
    color: '#fff',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontFamily: 'system-ui,sans-serif',
    boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
    whiteSpace: 'nowrap',
  })

  const logo = document.createElement('span')
  logo.textContent = '⚡'

  const name = document.createElement('span')
  name.textContent = 'Loadata'
  name.style.fontWeight = '700'
  name.style.color = '#a5b4fc'

  const hint = document.createElement('span')
  hint.textContent = 'Click to save · Esc to cancel'
  hint.style.color = '#c7d2fe'
  hint.style.fontSize = '12px'

  el.appendChild(logo)
  el.appendChild(name)
  el.appendChild(hint)
  return el
}

function showToast(msg: string) {
  const toast = document.createElement('div')
  toast.textContent = msg
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    zIndex: '2147483647',
    background: '#4f46e5',
    color: '#fff',
    padding: '12px 20px',
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: 'system-ui,sans-serif',
    fontWeight: '600',
    boxShadow: '0 4px 16px rgba(79,70,229,0.4)',
    animation: 'none',
  })
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 2500)
}
