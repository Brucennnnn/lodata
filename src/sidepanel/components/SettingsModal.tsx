import React, { useState } from 'react'
import { useStore } from '../store'
import type { Settings } from '../../lib/types'

export default function SettingsModal() {
  const { settings, saveSettings, setShowSettings } = useStore()
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [autoGroup, setAutoGroup] = useState(settings.autoGroup)
  const [summaryLength, setSummaryLength] = useState(settings.summaryLength)

  function save() {
    const next: Settings = { apiKey: apiKey.trim(), autoGroup, summaryLength }
    saveSettings(next)
    setShowSettings(false)
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) setShowSettings(false) }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">Settings</h2>
          <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">
            ✕
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* API Key */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Claude API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-api03-…"
              autoComplete="off"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
            />
            <p className="mt-1 text-xs text-slate-400">
              Stored locally in your browser. Never sent to our servers.{' '}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-500 underline"
              >
                Get a key →
              </a>
            </p>
          </div>

          {/* Summary length */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Summary Length
            </label>
            <div className="flex gap-2">
              {(['short', 'medium', 'long'] as const).map((len) => (
                <button
                  key={len}
                  onClick={() => setSummaryLength(len)}
                  className={`flex-1 py-2 rounded-lg text-sm capitalize font-medium transition-colors ${
                    summaryLength === len
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          {/* Auto-group toggle */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-700">Auto-group notes</div>
              <div className="text-xs text-slate-400">Assign AI groups on each save</div>
            </div>
            <button
              onClick={() => setAutoGroup(!autoGroup)}
              className={`relative w-11 h-6 rounded-full transition-colors ${autoGroup ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  autoGroup ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </div>

        <div className="px-5 pb-5">
          <button
            onClick={save}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}
