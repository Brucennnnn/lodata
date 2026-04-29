import React, { useState } from 'react'
import type { Note, Group } from '../../lib/types'

const SOURCE_BADGES: Record<string, { label: string; cls: string }> = {
  youtube:  { label: 'YouTube',  cls: 'bg-red-100 text-red-700' },
  facebook: { label: 'Facebook', cls: 'bg-blue-100 text-blue-700' },
  docs:     { label: 'Docs',     cls: 'bg-emerald-100 text-emerald-700' },
  news:     { label: 'News',     cls: 'bg-orange-100 text-orange-700' },
  stock:    { label: 'Stock',    cls: 'bg-green-100 text-green-700' },
  webpage:  { label: 'Web',      cls: 'bg-slate-100 text-slate-600' },
  other:    { label: 'Other',    cls: 'bg-slate-100 text-slate-600' },
}

const DOT_COLORS: Record<string, string> = {
  blue: 'bg-blue-400', green: 'bg-green-400', purple: 'bg-purple-400',
  orange: 'bg-orange-400', red: 'bg-red-400', yellow: 'bg-yellow-400',
  pink: 'bg-pink-400', teal: 'bg-teal-400',
}

interface Props {
  note: Note
  group?: Group
  onDelete: () => void
}

export default function NoteCard({ note, group, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const badge = SOURCE_BADGES[note.sourceType] ?? SOURCE_BADGES.other
  const timeAgo = formatTimeAgo(note.createdAt)
  const longSummary = note.summary.length > 220

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="px-4 pt-3 pb-2">
        {/* Top row */}
        <div className="flex items-start gap-2 mb-1.5">
          <img
            src={note.favicon}
            alt=""
            className="w-4 h-4 rounded mt-0.5 shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden' }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${badge.cls}`}>
                {badge.label}
              </span>
              {group && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <span className={`w-1.5 h-1.5 rounded-full ${DOT_COLORS[group.color] ?? 'bg-slate-400'}`} />
                  {group.name}
                </span>
              )}
              <span className="ml-auto text-xs text-slate-400 shrink-0">{timeAgo}</span>
            </div>
            <a
              href={note.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-slate-900 hover:text-indigo-600 line-clamp-1 leading-snug block"
            >
              {note.pageTitle}
            </a>
          </div>
        </div>

        {/* YouTube thumbnail */}
        {note.sourceType === 'youtube' && note.metadata.thumbnail && (
          <div className="mb-2 rounded-lg overflow-hidden">
            <img src={note.metadata.thumbnail} alt="" className="w-full h-24 object-cover" />
          </div>
        )}

        {/* Summary */}
        <p className={`text-sm text-slate-600 leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>
          {note.summary}
        </p>
        {longSummary && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-indigo-500 hover:text-indigo-700 mt-0.5"
          >
            {expanded ? 'less' : 'more'}
          </button>
        )}

        {/* Meta extras */}
        {(note.metadata.author || note.metadata.duration || note.metadata.price) && (
          <div className="mt-1.5 text-xs text-slate-400 flex gap-2 flex-wrap">
            {note.metadata.author && <span>By {note.metadata.author}</span>}
            {note.metadata.duration && <span>⏱ {note.metadata.duration}</span>}
            {note.metadata.price && note.metadata.ticker && (
              <span className="font-mono">{note.metadata.ticker} {note.metadata.price}</span>
            )}
          </div>
        )}
      </div>

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="px-4 pb-2 flex flex-wrap gap-1">
          {note.tags.map((tag) => (
            <span key={tag} className="text-xs px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-100 flex items-center gap-2">
        <a
          href={note.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-slate-400 hover:text-indigo-500 truncate flex-1"
        >
          {new URL(note.url).hostname}
        </a>
        {confirmDelete ? (
          <div className="flex items-center gap-1">
            <button
              onClick={onDelete}
              className="text-xs text-red-600 hover:text-red-700 font-semibold"
            >
              Delete
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-slate-300 hover:text-red-400 transition-colors text-sm leading-none p-0.5"
            title="Delete note"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}

function formatTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}
