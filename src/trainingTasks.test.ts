import { describe, test, expect } from 'vitest'
import { stops } from './course/world'
import { course } from './course/spanish'
import { training } from './course/training'
import { termSpeech } from './course/vocabulary'
import { phrase, target } from './course/schema'
import { clips } from './course/clips.json'
import { normalize, skills } from './questions'
import type { TrainingProgress } from './engine'
import {
  allWords,
  cityProgress,
  emptyProgress,
  grammarRound,
  practiceRound,
  wordRound,
} from './trainingTasks'

const tokens = (text: string) => normalize(text).match(/\p{L}+/gu) ?? []

describe.each(stops)('%s training ground', (city) => {
  const topic = course[city]
  const words = allWords(city)
  const drills = training[city].patterns.flatMap((g) => g.examples)
  const paper = training[city].practice.flat()
  const scored = topic.checkpoints.flat(2)
  const reviews = topic.reviews.flat()
  const examples = [...drills, ...paper]

  test('teaches all checkpoint forms and covers the words in practice, checkpoints and reviews', () => {
    const vocabulary = new Set(words.flatMap((w) => tokens(w.term[0])))
    const forms = new Set(examples.map((l) => normalize(target(l))))
    for (const l of [...examples, ...scored, ...reviews]) {
      expect(
        tokens(phrase(l)).filter((word) => !vocabulary.has(word)),
        phrase(l),
      ).toEqual([])
    }
    for (const l of scored) expect(forms.has(normalize(target(l))), phrase(l)).toBe(true)
    const written = new Set(paper.slice(4).map((l) => normalize(target(l))))
    for (const checkpoint of topic.checkpoints) {
      for (const l of checkpoint.slice(2).flat())
        expect(written.has(normalize(target(l))), phrase(l)).toBe(true)
    }
  })

  test('reserves assessment sentences and provides audio for every training item', () => {
    const reserved = new Set(
      [...scored, ...reviews, ...topic.trials.flat()].map((l) => normalize(phrase(l))),
    )
    expect(new Set(examples.map(phrase)).size).toBe(examples.length)
    for (const l of examples) {
      expect(reserved.has(normalize(phrase(l))), phrase(l)).toBe(false)
      expect(clips).toHaveProperty([phrase(l)])
    }
    for (const w of words) expect(clips).toHaveProperty([termSpeech(w.term)])
  })

  test('revisits missed items and can finish every task', () => {
    const progress: TrainingProgress = { words: [], grammar: [] }
    expect(new Set(words.map((w) => w.term[0])).size).toBe(words.length)
    const first = wordRound(city, progress, words[0])
    progress.words.push(...first.slice(1).map((t) => t.key))
    expect(wordRound(city, progress, words[1])[0].key).toBe(first[0].key)
    for (let i = 0; i < words.length && progress.words.length < words.length; i++) {
      const tasks = wordRound(city, progress, words[0])
      expect(tasks.length).toBeLessThanOrEqual(5)
      for (const t of tasks) {
        expect(progress.words).not.toContain(t.key)
        expect(t.choices).toContain(t.answer)
        expect(new Set(t.choices.map(normalize)).size).toBe(3)
        progress.words.push(t.key)
      }
    }
    const grammar = grammarRound(city, emptyProgress)
    expect(grammar).toHaveLength(drills.length)
    const practice = practiceRound(city)
    expect(practice.map((t) => t.skill)).toEqual(skills.flatMap((s) => [s, s]))
    for (const t of [...grammar, ...practice.slice(0, 4)]) {
      expect(t.choices).toContain(t.answer)
      expect(new Set(t.choices.map(normalize)).size).toBe(2)
    }
    progress.grammar = grammar.slice(1).map((t) => t.key)
    expect(grammarRound(city, progress).map((t) => t.key)).toEqual([grammar[0].key])
    progress.grammar.push(grammar[0].key)
    expect(cityProgress(city, progress).complete).toBe(false)
    progress.practice = { score: 8, missed: [] }
    expect(cityProgress(city, progress).complete).toBe(true)
  })
})
