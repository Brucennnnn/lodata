import React, { useState } from 'react'

type Status = 'idle' | 'picking' | 'saving' | 'saved' | 'error'

export default function Popup() {
  const [status, setStatus] = useState<Status>('idle')
  const [errMsg, setErrMsg] = useState('')

  async function activatePicker() {
    setStatus('picking')
    try {
      const result = await chrome.runtime.sendMessage({ action: 'ACTIVATE_PICKER' }) as { ok: boolean; error?: string }
      if (result?.ok === false) throw new Error(result.error)
      window.close()
    } catch (e) {
      setStatus('error')
      setErrMsg(friendlyError(e))
    }
  }

  async function saveFullPage() {
    setStatus('saving')
    try {
      const result = await chrome.runtime.sendMessage({ action: 'SAVE_FULL_PAGE' }) as { ok: boolean; error?: string }
      if (result?.ok === false) throw new Error(result.error)
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2200)
    } catch (e) {
      setStatus('error')
      setErrMsg(friendlyError(e))
    }
  }

  function friendlyError(e: unknown): string {
    const msg = e instanceof Error ? e.message : String(e)
    if (msg.includes('restricted') || msg.includes('chrome://') || msg.includes('Cannot access')) {
      return 'Cannot access browser pages. Navigate to a regular website.'
    }
    return msg || 'Something went wrong'
  }

  async function openNotes() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (tab?.windowId !== undefined) {
      await (chrome.sidePanel as unknown as { open: (o: { windowId: number }) => Promise<void> }).open({
        windowId: tab.windowId,
      })
      window.close()
    }
  }

  return (
    <div className="w-72 bg-white font-sans select-none">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 flex items-center gap-2">
        <span className="text-white text-lg font-bold tracking-tight">⚡ Loadata</span>
        <span className="ml-auto text-indigo-200 text-xs font-medium">Knowledge Builder</span>
      </div>

      {/* Actions */}
      <div className="p-3 space-y-2">
        <ActionButton
          icon="🎯"
          title="Pick Element"
          subtitle="Hover & click any element to save"
          color="indigo"
          disabled={status === 'picking'}
          onClick={activatePicker}
        />
        <ActionButton
          icon={status === 'saving' ? '⏳' : status === 'saved' ? '✅' : '📄'}
          title={status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved!' : 'Save Full Page'}
          subtitle="Extract & AI-summarize entire page"
          color="violet"
          disabled={status === 'saving' || status === 'saved'}
          onClick={saveFullPage}
        />
        <ActionButton
          icon="📚"
          title="Open Notes"
          subtitle="View your knowledge base"
          color="slate"
          onClick={openNotes}
        />
      </div>

      {status === 'error' && (
        <div className="mx-3 mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          {errMsg}
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-100 text-center text-xs text-slate-400">
        Ctrl+Shift+L to pick · Esc to cancel
      </div>
    </div>
  )
}

interface ActionButtonProps {
  icon: string
  title: string
  subtitle: string
  color: 'indigo' | 'violet' | 'slate'
  disabled?: boolean
  onClick: () => void
}

const colorMap = {
  indigo: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900',
  violet: 'bg-violet-50 hover:bg-violet-100 text-violet-900',
  slate: 'bg-slate-50 hover:bg-slate-100 text-slate-900',
}

const subColorMap = {
  indigo: 'text-indigo-500',
  violet: 'text-violet-500',
  slate: 'text-slate-500',
}

function ActionButton({ icon, title, subtitle, color, disabled, onClick }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed ${colorMap[color]}`}
    >
      <span className="text-2xl leading-none">{icon}</span>
      <div>
        <div className="font-semibold text-sm">{title}</div>
        <div className={`text-xs ${subColorMap[color]}`}>{subtitle}</div>
      </div>
    </button>
  )
}
