import React from 'react'
import type { Group, Note } from '../../lib/types'
import { useStore } from '../store'

const DOT_COLORS: Record<string, string> = {
  blue: 'bg-blue-400', green: 'bg-green-400', purple: 'bg-purple-400',
  orange: 'bg-orange-400', red: 'bg-red-400', yellow: 'bg-yellow-400',
  pink: 'bg-pink-400', teal: 'bg-teal-400',
}

interface Props {
  groups: Group[]
  notes: Note[]
}

export default function GroupPanel({ groups, notes }: Props) {
  const { selectedGroupId, setSelectedGroup } = useStore()

  return (
    <div className="w-40 shrink-0 bg-white border-r border-slate-200 flex flex-col overflow-hidden">
      <div className="px-3 py-3 border-b border-slate-100 shrink-0">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Groups</h2>
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        <GroupItem
          label="All Notes"
          icon="📚"
          count={notes.length}
          active={selectedGroupId === null}
          onClick={() => setSelectedGroup(null)}
        />

        {groups.map((g) => (
          <button
            key={g.id}
            onClick={() => setSelectedGroup(g.id)}
            className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors ${
              selectedGroupId === g.id
                ? 'bg-indigo-50 text-indigo-700 font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${DOT_COLORS[g.color] ?? 'bg-slate-400'}`} />
            <span className="truncate text-sm">{g.name}</span>
            <span className="ml-auto text-xs text-slate-400 shrink-0">{g.noteIds.length}</span>
          </button>
        ))}

        {groups.length === 0 && (
          <p className="px-3 py-4 text-xs text-slate-400 text-center leading-relaxed">
            Save notes to see AI groups
          </p>
        )}
      </div>
    </div>
  )
}

function GroupItem({
  label, icon, count, active, onClick,
}: {
  label: string; icon: string; count: number; active: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors ${
        active ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'
      }`}
    >
      <span className="text-base leading-none">{icon}</span>
      <span className="truncate text-sm">{label}</span>
      <span className="ml-auto text-xs text-slate-400 shrink-0">{count}</span>
    </button>
  )
}
