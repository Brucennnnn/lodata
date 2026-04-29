import type { Note, Group, Settings } from './types'

const KEYS = {
  NOTES: 'lodata_notes',
  GROUPS: 'lodata_groups',
  SETTINGS: 'lodata_settings',
} as const

const defaultSettings: Settings = {
  apiKey: '',
  autoGroup: true,
  summaryLength: 'medium',
}

export const storage = {
  async getNotes(): Promise<Note[]> {
    const r = await chrome.storage.local.get(KEYS.NOTES)
    return r[KEYS.NOTES] ?? []
  },

  async saveNote(note: Note): Promise<void> {
    const notes = await this.getNotes()
    notes.unshift(note)
    await chrome.storage.local.set({ [KEYS.NOTES]: notes })
  },

  async deleteNote(id: string): Promise<void> {
    const notes = await this.getNotes()
    await chrome.storage.local.set({ [KEYS.NOTES]: notes.filter((n) => n.id !== id) })
  },

  async updateNote(id: string, updates: Partial<Note>): Promise<void> {
    const notes = await this.getNotes()
    const i = notes.findIndex((n) => n.id === id)
    if (i !== -1) {
      notes[i] = { ...notes[i], ...updates }
      await chrome.storage.local.set({ [KEYS.NOTES]: notes })
    }
  },

  async getGroups(): Promise<Group[]> {
    const r = await chrome.storage.local.get(KEYS.GROUPS)
    return r[KEYS.GROUPS] ?? []
  },

  async saveGroups(groups: Group[]): Promise<void> {
    await chrome.storage.local.set({ [KEYS.GROUPS]: groups })
  },

  async getSettings(): Promise<Settings> {
    const r = await chrome.storage.local.get(KEYS.SETTINGS)
    return { ...defaultSettings, ...(r[KEYS.SETTINGS] ?? {}) }
  },

  async saveSettings(settings: Settings): Promise<void> {
    await chrome.storage.local.set({ [KEYS.SETTINGS]: settings })
  },
}
