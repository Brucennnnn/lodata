import React from 'react'
import { useStore } from '../store'

export default function SearchBar() {
  const { searchQuery, setSearch } = useStore()

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
        🔍
      </span>
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search notes, tags, summaries…"
        className="w-full pl-8 pr-8 py-2 bg-slate-100 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:bg-white transition-colors"
      />
      {searchQuery && (
        <button
          onClick={() => setSearch('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
        >
          ✕
        </button>
      )}
    </div>
  )
}
