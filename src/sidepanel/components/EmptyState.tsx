import React from 'react'

export default function EmptyState({ hasNotes }: { hasNotes: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <span className="text-5xl mb-4">{hasNotes ? '🔍' : '⚡'}</span>
      <h3 className="font-bold text-slate-700 text-base mb-2">
        {hasNotes ? 'No matching notes' : 'Start building your knowledge'}
      </h3>
      <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
        {hasNotes
          ? 'Try different search terms or select All Notes from the sidebar.'
          : 'Click the Loadata icon in your toolbar, then use "Pick Element" to capture any section of a webpage, or "Save Full Page" to save everything.'}
      </p>
    </div>
  )
}
