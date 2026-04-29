import React, { useEffect } from 'react'
import { useStore } from './store'
import type { Message } from '../lib/types'
import GroupPanel from './components/GroupPanel'
import SearchBar from './components/SearchBar'
import NoteCard from './components/NoteCard'
import SettingsModal from './components/SettingsModal'
import EmptyState from './components/EmptyState'

export default function App() {
  const {
    notes, groups, settings, searchQuery, selectedGroupId, isRegrouping, showSettings,
    loadAll, addNote, deleteNote, setGroups, setRegrouping, setShowSettings,
  } = useStore()

  useEffect(() => {
    loadAll()

    const listener = (msg: Message) => {
      if (msg.action === 'NOTE_SAVED') addNote(msg.payload)
      else if (msg.action === 'GROUPS_UPDATED') {
        // Groups updated — also reload notes so their groupId references are fresh
        setGroups(msg.payload)
        loadAll()
      }
    }

    chrome.runtime.onMessage.addListener(listener)
    return () => chrome.runtime.onMessage.removeListener(listener)
  }, [])

  const visibleNotes = notes
    .filter((n) => {
      if (!selectedGroupId) return true
      const g = groups.find((g) => g.id === selectedGroupId)
      return g?.noteIds.includes(n.id) ?? false
    })
    .filter((n) => {
      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      return (
        n.pageTitle.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.rawText.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      )
    })

  async function handleRegroup() {
    setRegrouping(true)
    try {
      await chrome.runtime.sendMessage({ action: 'REGROUP' })
    } finally {
      setRegrouping(false)
    }
  }

  return (
    <div className="flex h-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <GroupPanel groups={groups} notes={notes} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-2 shrink-0">
          <span className="font-bold text-indigo-600 text-base tracking-tight">⚡ Loadata</span>
          <div className="flex-1" />
          <button
            onClick={handleRegroup}
            disabled={isRegrouping || notes.length === 0 || !settings.apiKey}
            className="text-xs px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold disabled:opacity-40 transition-colors"
            title={!settings.apiKey ? 'Add API key in settings' : 'Re-cluster all notes with AI'}
          >
            {isRegrouping ? '⏳ Assigning…' : '🔮 Assign Groups'}
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors text-base"
            title="Settings"
          >
            ⚙️
          </button>
        </div>

        {!settings.apiKey && (
          <div className="mx-3 mt-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2 shrink-0">
            <span>⚠️</span>
            <span>Add your Claude API key to enable AI summaries & grouping.</span>
            <button onClick={() => setShowSettings(true)} className="ml-auto underline font-semibold whitespace-nowrap">
              Configure
            </button>
          </div>
        )}

        {/* Search */}
        <div className="px-3 pt-2 pb-1 shrink-0">
          <SearchBar />
        </div>

        {/* Count */}
        <div className="px-3 pb-1 text-xs text-slate-400 shrink-0">
          {visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'}
          {searchQuery && ` for "${searchQuery}"`}
        </div>

        {/* Notes */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-2">
          {visibleNotes.length === 0 ? (
            <EmptyState hasNotes={notes.length > 0} />
          ) : (
            visibleNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                group={groups.find((g) => g.id === note.groupId)}
                onDelete={() => deleteNote(note.id)}
              />
            ))
          )}
        </div>
      </div>

      {showSettings && <SettingsModal />}
    </div>
  )
}
