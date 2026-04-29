import { storage } from '../lib/storage'
import { summarizeContent, generateTags, assignToGroup } from '../lib/claude'
import type { Message, CapturedContent, Note, Group } from '../lib/types'

chrome.runtime.onMessage.addListener((msg: Message, _sender, sendResponse) => {
  handleMessage(msg)
    .then(sendResponse)
    .catch((err: Error) => {
      console.error('[Loadata]', err)
      broadcastToPanel({ action: 'ERROR', payload: { message: err.message } })
      sendResponse({ ok: false, error: err.message })
    })
  return true
})

// Open side panel when action icon clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.windowId) {
    chrome.sidePanel.open({ windowId: tab.windowId })
  }
})

async function handleMessage(msg: Message): Promise<unknown> {
  switch (msg.action) {
    case 'ACTIVATE_PICKER':
    case 'SAVE_FULL_PAGE':
      await forwardToActiveTab(msg)
      return { ok: true }

    case 'ELEMENT_CAPTURED':
    case 'PAGE_CAPTURED': {
      const note = await processCapture(msg.payload)
      await storage.saveNote(note)
      broadcastToPanel({ action: 'NOTE_SAVED', payload: note })

      const settings = await storage.getSettings()
      if (settings.autoGroup && settings.apiKey) {
        runGrouping(note).catch(console.error)
      }
      return { ok: true }
    }

    case 'REGROUP': {
      const [notes, settings] = await Promise.all([storage.getNotes(), storage.getSettings()])
      if (!settings.apiKey) return { ok: false, error: 'No API key' }

      const ungrouped = notes.filter((n) => !n.groupId)
      if (ungrouped.length === 0) return { ok: true }

      // Assign each ungrouped note using the same logic as auto-group on save
      for (const note of ungrouped) {
        await runGrouping(note)
      }

      const updatedGroups = await storage.getGroups()
      broadcastToPanel({ action: 'GROUPS_UPDATED', payload: updatedGroups })
      return { ok: true }
    }

    default:
      return { ok: false, error: 'Unknown action' }
  }
}

async function processCapture(content: CapturedContent): Promise<Note> {
  const settings = await storage.getSettings()

  let summary = content.rawText.slice(0, 300) + (content.rawText.length > 300 ? '...' : '')
  let tags: string[] = []

  if (settings.apiKey) {
    try {
      summary = await summarizeContent(content.rawText, content.sourceType, settings)
      tags = await generateTags(content.rawText, summary, settings)
    } catch (err) {
      console.error('[Loadata] AI error:', err)
    }
  }

  return {
    id: crypto.randomUUID(),
    url: content.url,
    pageTitle: content.pageTitle,
    favicon: content.favicon,
    sourceType: content.sourceType,
    selectedHtml: content.selectedHtml,
    rawText: content.rawText,
    summary,
    tags,
    metadata: content.metadata,
    selector: content.selector,
    createdAt: new Date().toISOString(),
  }
}

async function runGrouping(note: Note) {
  const [settings, existingGroups] = await Promise.all([storage.getSettings(), storage.getGroups()])
  const result = await assignToGroup(note.tags, note.summary, existingGroups, settings)

  let targetGroupId: string
  const updatedGroups = [...existingGroups]

  if (result.groupId) {
    targetGroupId = result.groupId
    const g = updatedGroups.find((g) => g.id === targetGroupId)
    if (g && !g.noteIds.includes(note.id)) g.noteIds.push(note.id)
  } else if (result.newGroup) {
    const newGroup: Group = {
      id: crypto.randomUUID(),
      ...result.newGroup,
      noteIds: [note.id],
      createdAt: new Date().toISOString(),
    }
    targetGroupId = newGroup.id
    updatedGroups.push(newGroup)
  } else {
    return
  }

  await storage.saveGroups(updatedGroups)
  await storage.updateNote(note.id, { groupId: targetGroupId })
  broadcastToPanel({ action: 'GROUPS_UPDATED', payload: updatedGroups })
}

async function forwardToActiveTab(msg: Message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) throw new Error('No active tab found')

  const url = tab.url ?? ''
  if (
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.startsWith('https://chrome.google.com/webstore')
  ) {
    throw new Error('Cannot access restricted browser pages. Navigate to a regular website.')
  }

  try {
    await chrome.tabs.sendMessage(tab.id, msg)
  } catch {
    // Content script not yet loaded in this tab (e.g. tab was open before extension install).
    // Inject it now using the path from the compiled manifest, then retry.
    const manifest = chrome.runtime.getManifest()
    const contentScriptFiles = manifest.content_scripts?.[0]?.js ?? []
    if (contentScriptFiles.length > 0) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: contentScriptFiles,
      })
      // Small delay for the script to initialize its message listener
      await new Promise((r) => setTimeout(r, 150))
      await chrome.tabs.sendMessage(tab.id, msg)
    } else {
      throw new Error('Content script not available on this page')
    }
  }
}

function broadcastToPanel(msg: Message) {
  chrome.runtime.sendMessage(msg).catch(() => {
    // side panel may not be open
  })
}
