import type { Place } from './course/world'
import { vocabulary, type Card, type Term } from './course/vocabulary'
import { training } from './course/training'
import { phrase, target, type Line } from './course/schema'
import { shuffle, skills, type Skill } from './questions'
import { course } from './course/spanish'
import type { TrainingProgress } from './engine'

export type Section = 'words' | 'grammar' | 'practice'
export type Word = { term: Term; card: Card }
export type Task = {
  key: string
  prompt: string
  answer: string
  choices: string[]
  note: string
  skill: Skill
  word?: Word
  line?: Line
}

export function allWords(city: Place): Word[] {
  return vocabulary[city].flatMap((card) => card.forms.map((term) => ({ term, card })))
}
export const emptyProgress: TrainingProgress = { words: [], grammar: [] }

export function cityProgress(city: Place, progress: TrainingProgress) {
  const words = allWords(city)
  const grammar = training[city].patterns.flatMap((g) => g.examples)
  const learned = words.filter((w) => progress.words.includes(w.term[0])).length
  const solved = grammar.filter((l) => progress.grammar.includes(phrase(l))).length
  return {
    words: [learned, words.length],
    grammar: [solved, grammar.length],
    practice: [progress.practice?.score ?? 0, 8],
    complete: learned === words.length && solved === grammar.length && progress.practice?.score === 8,
  }
}

// A contrast from the same card is more useful than two unrelated choices.
export function wordRound(city: Place, progress: TrainingProgress, current: Word): Task[] {
  const all = allWords(city)
  const pending = all.filter((w) => !progress.words.includes(w.term[0]))
  const pool = pending.length ? pending : all
  const first = pool.find((w) => w.term === current.term) ?? pool[0]
  return [first, ...pool.filter((w) => w !== first)].slice(0, 5).map(({ term, card }, i) => {
    const listen = i % 2 === 1
    const side = listen ? 1 : 0
    const answer = term[side]
    const contrast = card.forms.filter((t) => t !== term).map((t) => t[side])
    const candidates = [...new Set([...shuffle(contrast), ...shuffle(all.map((w) => w.term[side]))])]
    return {
      key: term[0],
      word: { term, card },
      skill: listen ? 'Listening' : 'Reading',
      prompt: listen
        ? 'Which [meaning] did you hear?'
        : 'Choose the [Spanish] for this picture and meaning.',
      note: card.tip,
      answer,
      choices: shuffle([answer, ...candidates.filter((c) => c !== answer).slice(0, 2)]),
    }
  })
}

export function grammarRound(city: Place, progress: TrainingProgress): Task[] {
  const tasks = training[city].patterns.flatMap(({ note, examples }) =>
    examples.map(
      (line): Task => ({
        key: phrase(line),
        skill: 'Writing',
        line,
        note,
        prompt: 'Choose the [missing form].',
        answer: target(line),
        choices: shuffle(examples.map(target)),
      }),
    ),
  )
  const pending = tasks.filter((t) => !progress.grammar.includes(t.key))
  return shuffle(pending.length ? pending : tasks)
}

export function practiceRound(city: Place): Task[] {
  return training[city].practice.flatMap((pair, i) =>
    shuffle(pair).map((line): Task => {
      const match = i < 2
      return {
        key: phrase(line),
        line,
        skill: skills[i],
        note: course[city].rule,
        prompt:
          i === 0
            ? 'Which [translation] fits?'
            : i === 1
              ? 'What did you [hear]?'
              : 'Write the [missing Spanish].',
        answer: match ? line[1] : target(line),
        choices: match ? shuffle(pair.map((l) => l[1])) : [],
      }
    }),
  )
}
