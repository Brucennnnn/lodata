import { activatePicker, deactivatePicker } from './picker'
import { extractPage } from './extractors'
import type { Message } from '../lib/types'

chrome.runtime.onMessage.addListener((msg: Message) => {
  if (msg.action === 'ACTIVATE_PICKER') {
    activatePicker()
  } else if (msg.action === 'DEACTIVATE_PICKER') {
    deactivatePicker()
  } else if (msg.action === 'SAVE_FULL_PAGE') {
    const content = extractPage()
    chrome.runtime.sendMessage({ action: 'PAGE_CAPTURED', payload: content })
  }
})
