import { create } from 'zustand'
import type { Note, Group, Settings } from '../lib/types'
import { storage } from '../lib/storage'

interface AppStore {
  notes: Note[]
  groups: Group[]
  settings: Settings
  searchQuery: string
  selectedGroupId: string | null
  isRegrouping: boolean
  showSettings: boolean
  loadAll: () => Promise<void>
  addNote: (note: Note) => void
  deleteNote: (id: string) => void
  setGroups: (groups: Group[]) => void
  saveSettings: (s: Settings) => void
  setSearch: (q: string) => void
  setSelectedGroup: (id: string | null) => void
  setRegrouping: (v: boolean) => void
  setShowSettings: (v: boolean) => void
}

export const useStore = create<AppStore>((set) => ({
  notes: [],
  groups: [],
  settings: { apiKey: '', autoGroup: true, summaryLength: 'medium' },
  searchQuery: '',
  selectedGroupId: null,
  isRegrouping: false,
  showSettings: false,

  async loadAll() {
    const [notes, groups, settings] = await Promise.all([
      storage.getNotes(),
      storage.getGroups(),
      storage.getSettings(),
    ])
    set({ notes, groups, settings })
  },

  addNote(note) {
    set((s) => ({ notes: [note, ...s.notes] }))
  },

  deleteNote(id) {
    storage.deleteNote(id)
    set((s) => ({
      notes: s.notes.filter((n) => n.id !== id),
      groups: s.groups.map((g) => ({ ...g, noteIds: g.noteIds.filter((nid) => nid !== id) })),
    }))
  },

  setGroups(groups) {
    set({ groups })
  },

  saveSettings(settings) {
    storage.saveSettings(settings)
    set({ settings })
  },

  setSearch(searchQuery) {
    set({ searchQuery })
  },

  setSelectedGroup(selectedGroupId) {
    set({ selectedGroupId })
  },

  setRegrouping(isRegrouping) {
    set({ isRegrouping })
  },

  setShowSettings(showSettings) {
    set({ showSettings })
  },
}))
