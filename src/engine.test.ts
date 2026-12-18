import { describe, test, expect } from 'vitest'
import { stops, places, type Place } from './course/world'
import { course, deckExamples, treeExamples, tutorial } from './course/spanish'
import { phrase, target } from './course/schema'
import { clips } from './course/clips.json'
import { makeSession, skills, correct, family, type Mode } from './questions'
import {
  day,
  explorer,
  balance,
  transact,
  rankOf,
  record,
  finish,
  stats,
  nextReview,
  best,
  type Profile,
} from './engine'

function complete(p: Profile, mode: Mode, city: Place = 'london', score = 100, time = 0, rank = 1) {
  const session = makeSession(
    mode,
    city,
    rank,
    mode === 'trial' ? p.seen : p.attempts.map((a) => a.family),
  )
  const rows = session.questions.map((q, i) =>
    record(p, session, i, i < score ? q.answer : 'wrong', false, time),
  )
  return finish(p, session, rows, time)
}

describe('pilot content', () => {
  test('the deck, tree and tutorial have both Spanish takes', () => {
    const extras = [...deckExamples, ...tutorial.map((t) => t.line)].map(phrase)
    for (const speaker of ['Me', 'Nos']) {
      extras.push(...treeExamples.flat().map((s) => speaker + ' ' + s))
    }
    for (const text of extras) expect(clips).toHaveProperty([text])
    let offset = 0
    for (const [start, slow, end] of Object.values(clips)) {
      expect(start).toBe(offset)
      expect(slow).toBeGreaterThan(start)
      expect(end - slow).toBeGreaterThan(slow - start)
      offset = end
    }
  })
  test.each(stops)(
    '%s has playable practice, complete audio and 2 items in every checkpoint group',
    (city) => {
      const t = course[city]
      expect(t.transfer).not.toBe(city)
      const practice = t.lessons.flatMap((l) => [l.model, l.check, l.build, ...l.scene])
      for (const line of [
        ...practice,
        ...t.checkpoints.flat(2),
        ...t.reviews.flat(),
        ...t.trials.flat(),
      ]) {
        expect(target(line)).toBeTruthy()
        expect(clips).toHaveProperty([phrase(line)])
      }
      const lesson = makeSession('lesson', city)
      expect(lesson.questions).toHaveLength(4)
      for (const q of lesson.questions) {
        if (q.kind === 'choice') {
          expect(q.choices).toContain(q.answer)
          expect(new Set(q.choices).size).toBe(2)
        }
        expect(correct(q, q.answer.toUpperCase())).toBe(true)
      }
      const checkpoint = makeSession('checkpoint', city)
      expect(new Set(checkpoint.questions.map((q) => q.family)).size).toBe(8)
      for (const skill of skills)
        expect(checkpoint.questions.filter((q) => q.skill === skill)).toHaveLength(2)
    },
  )
  test('accents are meaningful', () => {
    const q = makeSession('lesson', 'rio').questions[3]
    expect(correct(q, 'CANTE')).toBe(false)
    expect(correct(q, ' canté! ')).toBe(true)
  })
  test('each topic has unique identifiers and reserves its trial and review questions', () => {
    expect(new Set(stops.map((s) => course[s].id)).size).toBe(stops.length)
    for (const s of stops) {
      const { lessons, checkpoints, reviews, trials } = course[s]
      const practice = lessons.flatMap((l) => [l.model, ...l.scene, l.build, l.check])
      const used = new Set([...practice, ...checkpoints.flat(2)].map(phrase))
      for (const line of [...reviews.flat(), ...trials.flat()]) {
        expect(used.has(phrase(line)), phrase(line)).toBe(false)
        used.add(phrase(line))
      }
      expect(reviews.flat().length).toBeGreaterThanOrEqual(3)
      for (const lesson of lessons) expect(lesson.distractor).not.toBe(target(lesson.check))
    }
  })
  test('sampler is balanced and confirmations use unseen material', () => {
    const sampler = makeSession('sampler', 'ibiza')
    for (const theme of [0, 1, 2])
      expect(sampler.questions.filter((q) => course[q.place].theme === theme)).toHaveLength(4)
    const first = makeSession('trial', 'london')
    const used = first.questions.map((q) => q.family)
    const second = makeSession('trial', 'london', 3, used)
    expect(second.rehearsal).toBe(false)
    for (const skill of skills) expect(second.questions.filter((q) => q.skill === skill)).toHaveLength(5)
    expect(second.questions.some((q) => used.includes(q.family))).toBe(false)
    expect(
      makeSession('trial', 'ibiza', 3, [...used, ...second.questions.map((q) => q.family)]).rehearsal,
    ).toBe(true)
  })
})

describe('evidence and progression', () => {
  test('spoken self ratings cannot affect writing and guided tutorials are always supported', () => {
    let p = complete(explorer(), 'dialogue', 'london')
    expect(p.attempts.every((a) => a.skill === 'Speaking' && a.credit === null)).toBe(true)
    expect(stats(p, 'london', 'Writing').state).toBe('Unseen')
    p = complete(p, 'tutorial', 'ibiza')
    expect(stats(p, 'ibiza', 'Writing')).toMatchObject({ count: 0, supported: 4 })
    expect(rankOf(p)).toBe(0)
  })
  test('a repeated trial cannot grant rank and early reviews cannot count', () => {
    const p = explorer()
    p.seen = stops.flatMap((s) => course[s].trials.flat().map((line) => family(s, line)))
    const next = complete(p, 'trial', 'london', 20, 0, 3)
    expect(rankOf(next)).toBe(0)
    expect(next.attempts.every((a) => a.support)).toBe(true)
    const early = complete(complete(next, 'checkpoint'), 'review', 'london', 3, day - 1)
    expect(early.results.at(-1)?.pass).toBe(false)
    expect(nextReview(early, 'london')).toBe(day)
  })
  test('zero balance through all six realms, with no paid aids', () => {
    let p = explorer()
    expect(balance(p)).toBe(0)
    expect(stops.filter((s) => places[s].rank <= rankOf(p))).toEqual(['london', 'ibiza'])
    p = complete(p, 'checkpoint', 'london', 6)
    expect(rankOf(p)).toBe(1)
    p = complete(p, 'checkpoint', 'london', 8)
    expect(rankOf(p)).toBe(1)
    p = complete(p, 'checkpoint', 'ibiza', 6)
    expect(rankOf(p)).toBe(2)
    for (const s of stops) p = complete(p, 'checkpoint', s, 7)
    expect(rankOf(p)).toBe(3)
    for (const s of stops) p = complete(p, 'review', s, 2, day)
    expect(rankOf(p)).toBe(4)
    p = complete(p, 'mixed', 'london', 16, day)
    expect(rankOf(p)).toBe(4)
    p = complete(p, 'mixed', 'london', 17, day)
    expect(rankOf(p)).toBe(5)
    expect(p.wallet.every((e) => e.amount > 0)).toBe(true)
    p = complete(p, 'checkpoint', 'ibiza', 0, 2 * day)
    expect(best(p, 'ibiza')).toBe(7)
    expect(rankOf(p)).toBe(5)
  })
  test('the starting cities and their first two unlocks are enough to open the full map', () => {
    let p = explorer()
    for (const city of ['london', 'ibiza', 'mexico', 'paris'] as const) {
      expect(places[city].rank).toBeLessThanOrEqual(rankOf(p))
      p = complete(p, 'checkpoint', city, 7)
    }
    expect(stops.every((city) => places[city].rank <= rankOf(p))).toBe(true)
  })
  test('a 17/20 with only 2/5 in a group fails, balanced 17/20 grants Golden Core', () => {
    let p = complete(explorer(), 'trial', 'london', 17, 0, 3)
    expect(rankOf(p)).toBe(0)
    const trial = makeSession('trial', 'london', 3)
    p = finish(
      p,
      trial,
      trial.questions.map((q, i) =>
        record(p, trial, i, [2, 6, 11].includes(i) ? 'no' : q.answer, false),
      ),
    )
    expect(rankOf(p)).toBe(3)
    expect(stops.filter((s) => places[s].rank <= rankOf(p))).toHaveLength(9)
    expect(stops.some((s) => skills.some((skill) => stats(p, s, skill).state === 'Secure'))).toBe(false)
  })
  test('support does not count towards independent accuracy or pass score', () => {
    const p = explorer()
    const play = makeSession('checkpoint', 'ibiza')
    const rows = play.questions.map((q, i) => record(p, play, i, q.answer, i < 3))
    const result = finish(p, play, rows)
    expect(rankOf(result)).toBe(0)
    expect(balance(result)).toBe(2)
    expect(stats(result, 'ibiza', 'Reading')).toMatchObject({ count: 0, supported: 2 })
    expect(finish(result, play, rows)).toBe(result)
  })
  test('delayed checks, secure evidence, due state and reset after an unsuccessful review', () => {
    let p = complete(explorer(), 'checkpoint')
    p = complete(p, 'checkpoint')
    expect(nextReview(p, 'london')).toBe(day)
    expect(stats(p, 'london', 'Reading', day - 1).state).toBe('Learning')
    p = complete(p, 'review', 'london', 3, day)
    expect(nextReview(p, 'london')).toBe(8 * day)
    expect(stats(p, 'london', 'Reading', day).state).toBe('Secure')
    expect(stats(p, 'london', 'Reading', 8 * day).state).toBe('Due')
    p = complete(p, 'review', 'london', 3, 8 * day)
    expect(nextReview(p, 'london')).toBe(29 * day)
    p = complete(p, 'review', 'london', 0, 29 * day)
    expect(nextReview(p, 'london')).toBe(30 * day)
    expect(rankOf(p)).toBe(1)
  })
  test('daily distinct activities capped at ten, checkpoint bonus once, no overdraft', () => {
    let p = explorer()
    for (const s of stops) p = complete(p, 'lesson', s, 0)
    p = complete(p, 'lesson', 'london', 4)
    expect(balance(p)).toBe(18)
    p = complete(p, 'checkpoint')
    p = complete(p, 'checkpoint')
    p = complete(p, 'dialogue')
    expect(balance(p)).toBe(25)
    p = complete(p, 'checkpoint', 'london', 8, day)
    expect(balance(p)).toBe(27)
    const payment = { amount: -6, label: 'Tree', key: 'tree', time: day }
    p = transact(p, payment)
    expect(balance(transact(p, payment))).toBe(21)
    expect(transact(p, { ...payment, amount: -22, key: 'deck' })).toBe(p)
  })
})
