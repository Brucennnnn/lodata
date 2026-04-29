export type SourceType = 'webpage' | 'youtube' | 'facebook' | 'docs' | 'news' | 'stock' | 'other'

export interface NoteMetadata {
  author?: string
  publishedAt?: string
  description?: string
  thumbnail?: string
  duration?: string
  price?: string
  ticker?: string
  siteName?: string
}

export interface Note {
  id: string
  url: string
  pageTitle: string
  favicon: string
  sourceType: SourceType
  selectedHtml?: string
  rawText: string
  summary: string
  tags: string[]
  metadata: NoteMetadata
  groupId?: string
  selector?: string
  createdAt: string
}

export interface Group {
  id: string
  name: string
  description: string
  color: string
  noteIds: string[]
  createdAt: string
}

export interface Settings {
  apiKey: string
  autoGroup: boolean
  summaryLength: 'short' | 'medium' | 'long'
}

export interface CapturedContent {
  url: string
  pageTitle: string
  favicon: string
  rawText: string
  selectedHtml?: string
  selector?: string
  metadata: NoteMetadata
  sourceType: SourceType
}

export type Message =
  | { action: 'ACTIVATE_PICKER' }
  | { action: 'DEACTIVATE_PICKER' }
  | { action: 'SAVE_FULL_PAGE' }
  | { action: 'ELEMENT_CAPTURED'; payload: CapturedContent }
  | { action: 'PAGE_CAPTURED'; payload: CapturedContent }
  | { action: 'NOTE_SAVED'; payload: Note }
  | { action: 'NOTE_DELETED'; payload: { id: string } }
  | { action: 'REGROUP' }
  | { action: 'GROUPS_UPDATED'; payload: Group[] }
  | { action: 'ERROR'; payload: { message: string } }
