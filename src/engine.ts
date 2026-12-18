import { course, version } from './course/spanish'
import { stops, type Place } from './course/world'
import { correct, type Session, type Skill, type Mode } from './questions'

export const day = 86_400_000
export type Attempt = {
  id: string
  learner: string
  concept: string
  place: Place
  itemVersion: string
  skill: Skill | 'Speaking'
  family: string
  context: Place
  mode: Mode
  support: boolean
  response: string
  credit: boolean | null
  error: string | null
  time: number
}
type Result = {
  id: string
  place: Place
  mode: Mode
  score: number
  time: number
  pass: boolean
  evidence: string[]
}
type Transaction = { key: string; amount: number; time: number; label: string }
type Award = { rank: number; evidence: string[]; time: number }
export type TrainingProgress = {
  words: string[]
  grammar: string[]
  practice?: { score: number; missed: Skill[]; transcripts?: number }
}
export type Profile = {
  id: string
  name: string
  avatar: number
  pet: number
  petName: string
  attempts: Attempt[]
  seen: string[]
  results: Result[]
  awards: Award[]
  wallet: Transaction[]
  slow: boolean
  reduced: boolean
  ready: boolean
  training?: Partial<Record<Place, TrainingProgress>>
}
export function explorer(name = 'Explorer'): Profile {
  return {
    id: crypto.randomUUID(),
    name,
    avatar: 0,
    pet: 0,
    petName: 'Zorro',
    attempts: [],
    seen: [],
    results: [],
    awards: [],
    wallet: [],
    slow: false,
    reduced: false,
    ready: false,
  }
}
export const rankOf = (p: Profile) => p.awards.at(-1)?.rank ?? 0
export const balance = (p: Profile) => p.wallet.reduce((n, event) => n + event.amount, 0)
export const owned = (p: Profile, key: string) => p.wallet.some((t) => t.key === key)
export function transact(p: Profile, event: Transaction): Profile {
  if (owned(p, event.key) || balance(p) + event.amount < 0) return p
  return { ...p, wallet: [...p.wallet, event] }
}

export function record(
  p: Profile,
  session: Session,
  index: number,
  response: string,
  support: boolean,
  time = Date.now(),
): Attempt {
  const q = session.questions[index]
  const credit = q.kind === 'speak' ? null : correct(q, response)
  const guided = q.kind === 'speak' || session.mode === 'tutorial' || session.rehearsal
  return {
    id: crypto.randomUUID(),
    learner: p.id,
    concept: course[q.place].id,
    place: q.place,
    itemVersion: version,
    skill: q.kind === 'speak' ? 'Speaking' : q.skill,
    family: q.family,
    context: q.context,
    mode: session.mode,
    support: support || guided,
    response,
    credit,
    error:
      credit !== false
        ? null
        : q.kind === 'gap'
          ? 'form'
          : q.kind === 'build'
            ? 'word-order'
            : 'meaning',
    time,
  }
}
export function best(p: Profile, s: Place) {
  return Math.max(
    0,
    ...p.results.filter((r) => r.mode === 'checkpoint' && r.place === s).map((r) => r.score),
  )
}
export function delayed(p: Profile, s: Place) {
  return p.results.some((r) => r.place === s && r.mode === 'review' && r.pass)
}
export function nextReview(p: Profile, s: Place) {
  const events = p.results.filter((r) => r.place === s)
  const first = events.find((r) => r.mode === 'checkpoint' || r.mode === 'lesson')
  if (!first) return null
  let next = first.time + day
  let streak = 0
  for (const event of events) {
    if (event.mode !== 'review' || event.time < next) continue
    streak = event.pass ? streak + 1 : 0
    next = event.time + day * [1, 7, 21][Math.min(2, streak)]
  }
  return next
}
export function stats(p: Profile, s: Place, skill: Skill, now = Date.now()) {
  const all = p.attempts.filter((a) => a.place === s && a.skill === skill)
  const independent = all.filter((a) => !a.support)
  const good = independent.filter((a) => a.credit)
  const last = independent.slice(-5)
  const due = (nextReview(p, s) ?? Infinity) <= now
  const secure =
    last.length === 5 &&
    last.filter((a) => a.credit).length >= 4 &&
    new Set(last.map((a) => a.family)).size >= 2 &&
    delayed(p, s) &&
    p.attempts.some((a) => a.place === s && a.context !== s && a.credit && !a.support)
  return {
    count: independent.length,
    correct: good.length,
    last: good.at(-1)?.time,
    supported: all.length - independent.length,
    state: all.length === 0 ? 'Unseen' : due ? 'Due' : secure ? 'Secure' : 'Learning',
  }
}

export function progress(p: Profile) {
  const passed = stops.filter((s) => best(p, s) >= 6)
  const strong = passed.filter((s) => best(p, s) >= 7)
  const themes = new Set(strong.map((s) => course[s].theme)).size
  const checks = stops.filter((s) => delayed(p, s)).length
  const final = p.results.some((r) => r.mode === 'mixed' && r.pass)
  const rank =
    strong.length === 9 && checks === 9 && final
      ? 5
      : strong.length >= 6 && themes === 3 && checks >= 3
        ? 4
        : strong.length >= 4 && themes >= 2
          ? 3
          : passed.length >= 2
            ? 2
            : passed.length
  return { passed, strong, themes, checks, rank }
}
export function groupScores(records: Attempt[]) {
  return Array.from(
    { length: 4 },
    (_, i) => records.slice(i * 5, i * 5 + 5).filter((a) => a.credit && !a.support).length,
  )
}
function localDate(time: number) {
  const d = new Date(time)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
}

export function finish(p: Profile, session: Session, records: Attempt[], time = Date.now()) {
  const { mode, place } = session
  if (records.length !== session.questions.length) throw Error('Incomplete activity')
  const id = records[0].id
  // Replaying the same submission cannot create another result, reward or award.
  if (p.results.some((r) => r.id === id)) return p
  const dueAt = nextReview(p, place)
  const validReview = dueAt !== null && time >= dueAt
  const score = records.filter((a) => a.credit && !a.support).length
  const pass =
    mode === 'trial'
      ? score >= 17 && groupScores(records).every((n) => n >= 3) && !session.rehearsal
      : mode === 'review'
        ? validReview && score >= 2
        : mode === 'checkpoint'
          ? score >= 6
          : mode === 'sampler'
            ? score >= 9
            : mode === 'mixed' || mode === 'mock'
              ? score >= 17
              : score === records.length
  const result = { id, mode, place, score, pass, time, evidence: records.map((a) => a.id) }
  let next = { ...p, attempts: [...p.attempts, ...records], results: [...p.results, result] }
  const daily = 'activity/' + localDate(time) + '/'
  const reward = (key: string, amount: number, label: string) => {
    next = transact(next, { key, amount, label, time })
  }
  if (p.wallet.filter((e) => e.key.startsWith(daily)).length < 10) {
    const distinct = ['lesson', 'checkpoint', 'dictation', 'dialogue', 'tutorial', 'review'].includes(
      mode,
    )
      ? place
      : 'course'
    reward(daily + mode + '/' + distinct, 2, 'Activity completed')
  }
  if (mode === 'checkpoint' && pass) reward('pass/' + version + '/' + place, 5, 'Checkpoint passed')
  if (mode === 'review' && validReview) reward('review/' + place + '/' + dueAt, 3, 'Review completed')
  const progressNow = progress(next)
  const trial = mode === 'trial' && pass ? Math.min(session.rank, progressNow.checks === 9 ? 5 : 4) : 0
  const rank = Math.max(trial, progressNow.rank)
  if (rank > rankOf(p)) {
    const evidence =
      trial >= rank
        ? [id]
        : next.results
            .filter((r) => r.pass && ['checkpoint', 'review', 'mixed'].includes(r.mode))
            .map((r) => r.id)
    next.awards = [...p.awards, { rank, evidence, time }]
  }
  return next
}
