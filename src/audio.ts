import { clips, version } from './course/clips.json'

// Keep replays local. On hosts without byte-range support, retain the first
// full response and slice all subsequent clips from it.
const packUrl = '/spanish.pack?v=' + version
let fullPack: Blob | undefined
const cache = new Map<number, Blob>()

export async function speechClip(text: string, slow: boolean): Promise<Blob> {
  const offsets = (clips as Record<string, number[]>)[text]
  if (!offsets) throw new Error('No recorded phrase')
  const [start, middle, end] = offsets
  const from = slow ? middle : start
  const to = slow ? end : middle
  const cached = cache.get(from)
  if (cached) return cached
  if (!fullPack) {
    const range = 'bytes=' + from + '-' + (to - 1)
    const response = await fetch(packUrl, { headers: { Range: range } })
    if (response.status === 206) {
      const data = await response.blob()
      if (data.size !== to - from) throw new Error('Incomplete Spanish audio clip')
      const clip = data.slice(0, data.size, 'audio/mpeg')
      cache.set(from, clip)
      return clip
    }
    if (response.status !== 200) throw new Error('Spanish audio unavailable')
    fullPack = await response.blob()
  }
  if (fullPack.size < to) throw new Error('Incomplete Spanish audio pack')
  return fullPack.slice(from, to, 'audio/mpeg')
}
