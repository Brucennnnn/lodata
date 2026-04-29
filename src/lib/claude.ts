import type { Group, Settings, SourceType } from './types'

const API_URL = 'https://api.codesmart.app/v1/messages'

async function callClaude(apiKey: string, system: string, userMsg: string, maxTokens = 512): Promise<string> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4.6',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: userMsg }],
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: { message?: string } }).error?.message ?? `API error ${res.status}`)
  }

  const data = await res.json() as { content: Array<{ type: string; text: string }> }
  return data.content[0]?.text ?? ''
}

const LENGTHS: Record<Settings['summaryLength'], string> = {
  short: '2-3 sentences',
  medium: '1 short paragraph',
  long: '2-3 paragraphs',
}

export async function summarizeContent(rawText: string, sourceType: SourceType, settings: Settings): Promise<string> {
  if (!settings.apiKey) throw new Error('No API key configured')
  const len = LENGTHS[settings.summaryLength]
  return callClaude(
    settings.apiKey,
    `You are a knowledge assistant. Summarize the provided ${sourceType} content in ${len}. Capture key insights. Do not start with "Here is a summary:".`,
    rawText.slice(0, 8000),
    512,
  )
}

export async function generateTags(rawText: string, summary: string, settings: Settings): Promise<string[]> {
  if (!settings.apiKey) throw new Error('No API key configured')
  const raw = await callClaude(
    settings.apiKey,
    'Return ONLY a JSON array of 5-8 concise lowercase topic tags. Example: ["machine learning","python","tutorial"]. No explanation.',
    `Content: ${rawText.slice(0, 3000)}\nSummary: ${summary}`,
    128,
  )
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

export async function assignToGroup(
  tags: string[],
  summary: string,
  existingGroups: Group[],
  settings: Settings,
): Promise<{ groupId?: string; newGroup?: { name: string; description: string; color: string } }> {
  if (!settings.apiKey) return { newGroup: { name: tags[0] ?? 'General', description: '', color: randomColor() } }

  const groupList = existingGroups.map((g) => `id:${g.id} name:"${g.name}" desc:"${g.description}"`).join('\n')
  const prompt = existingGroups.length
    ? `Tags: ${tags.join(', ')}\nSummary: ${summary.slice(0, 400)}\n\nExisting groups:\n${groupList}`
    : `Tags: ${tags.join(', ')}\nSummary: ${summary.slice(0, 400)}\n\nNo existing groups yet.`

  const raw = await callClaude(
    settings.apiKey,
    `You are a knowledge organizer. Decide if a note belongs to an existing group or needs a new one.
Respond ONLY with valid JSON in one of these formats:
{"match": "<existing_group_id>"}
{"new": {"name": "Group Name", "description": "Short description", "color": "<one of: blue|green|purple|orange|red|yellow|pink|teal>"}}`,
    prompt,
    128,
  )

  try {
    const parsed = JSON.parse(raw) as { match?: string; new?: { name: string; description: string; color: string } }
    if (parsed.match) return { groupId: parsed.match }
    if (parsed.new) return { newGroup: { color: randomColor(), ...parsed.new } }
  } catch { /* fall through */ }

  return { newGroup: { name: tags[0] ?? 'General', description: '', color: randomColor() } }
}

export async function regroupAllNotes(
  notesSummary: string,
  settings: Settings,
): Promise<Array<{ name: string; description: string; color: string; noteIds: string[] }>> {
  if (!settings.apiKey) return []

  const raw = await callClaude(
    settings.apiKey,
    `You are a knowledge organizer. Group notes into logical clusters.
Return ONLY a JSON array: [{"name":"Group","description":"desc","color":"blue","noteIds":["id1","id2"]}]
Color must be one of: blue, green, purple, orange, red, yellow, pink, teal`,
    notesSummary,
    1024,
  )

  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const COLORS = ['blue', 'green', 'purple', 'orange', 'red', 'yellow', 'pink', 'teal']
function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)]
}
