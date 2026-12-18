import { course, tutorial } from './course/spanish'
import { phrase, target, type Line, type Pair, type Lesson } from './course/schema'
import { stops, type Place } from './course/world'

export const skills = ['Reading', 'Listening', 'Writing', 'Transfer'] as const
export type Skill = (typeof skills)[number]
export const modes = {
  lesson: 'Field lesson',
  checkpoint: 'Topic checkpoint',
  review: 'Delayed check',
  sampler: 'Placement sampler',
  trial: 'Breakthrough trial',
  mixed: 'Mixed test',
  mock: 'Extra mock',
  tutorial: 'Guided tutorial',
  circuit: 'World circuit',
  dictation: 'Dictation',
  dialogue: 'Role-play',
}
export type Mode = keyof typeof modes
export type Question = {
  place: Place
  context: Place
  skill: Skill
  family: string
  line: Line
  prompt: string
  kind: 'choice' | 'gap' | 'build' | 'dictation' | 'speak'
  choices: string[]
  answer: string
}
export type Session = {
  mode: Mode
  place: Place
  rank: number
  questions: Question[]
  rehearsal: boolean
  lesson: Lesson
}

export function shuffle<T>(list: T[]): T[] {
  const result = list.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export function normalize(value: string) {
  return value
    .trim()
    .normalize('NFC')
    .toLocaleLowerCase('es')
    .replace(/[¿?¡!,.;:]/g, '')
    .replace(/\s+/g, ' ')
}
export function correct(q: Question, value: string) {
  return normalize(value) === normalize(q.answer)
}
export function family(place: Place, line: Line) {
  return course[place].id + '/' + normalize(phrase(line))
}

function question(place: Place, lines: Pair, variant: number, skill: Skill): Question {
  const topic = course[place]
  const line = lines[variant]
  const isMatch = skill === 'Reading' || skill === 'Listening'
  const context = skill === 'Transfer' ? topic.transfer : place
  return {
    place,
    context,
    line,
    skill,
    family: family(place, line),
    kind: isMatch ? 'choice' : 'gap',
    prompt: !isMatch
      ? 'Write the missing Spanish.'
      : skill === 'Reading'
        ? 'Which translation fits?'
        : 'What did you hear?',
    choices: isMatch ? shuffle(lines.map((l) => l[1])) : [],
    answer: isMatch ? line[1] : target(line),
  }
}

function practice(place: Place, lesson: Lesson): Question[] {
  const { build, check, distractor, scene, task, listen } = lesson
  const words = phrase(build).split(' ')
  const tokens = shuffle(words)
  if (tokens.join(' ') === phrase(build)) tokens.push(tokens.shift()!)
  const base = question(place, scene, 0, 'Writing')
  return [
    { ...question(place, scene, 0, 'Listening'), prompt: listen },
    {
      ...question(place, scene, 1, 'Reading'),
      prompt: task[0],
      choices: shuffle(task.slice(1)),
      answer: task[1],
    },
    {
      ...base,
      family: family(place, build),
      kind: 'build',
      line: build,
      answer: phrase(build),
      choices: tokens,
      prompt: 'Build your reply.',
    },
    {
      ...base,
      family: family(place, check),
      kind: 'choice',
      line: check,
      answer: target(check),
      choices: shuffle([target(check), distractor]),
      prompt: 'Complete the sentence.',
    },
  ]
}

function draw<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

function poolFor(place: Place, pairs: Pair[]) {
  return pairs.flatMap((pair) => pair.map((line, v) => ({ place, pair, v, id: family(place, line) })))
}

export function makeSession(mode: Mode, place: Place, rank = 1, used: string[] = []): Session {
  const questions: Question[] = []
  const lesson = draw(course[place].lessons)
  const checkpoint = draw(course[place].checkpoints)
  let rehearsal = false
  switch (mode) {
    case 'lesson':
      questions.push(...practice(place, lesson))
      break
    case 'dialogue':
      for (const line of [lesson.scene[0], lesson.scene[1], lesson.build, lesson.check]) {
        questions.push({
          ...question(place, lesson.scene, 0, 'Writing'),
          line,
          kind: 'speak',
          prompt: 'Say your line in Spanish.',
          family: family(place, line),
          answer: phrase(line),
        })
      }
      break
    case 'tutorial': {
      tutorial.forEach(({ line, prompt }) =>
        questions.push({
          ...question(place, lesson.scene, 0, 'Writing'),
          line,
          kind: 'choice',
          choices: shuffle(['gusta', 'gustan']),
          prompt,
          family: family(place, line),
          answer: target(line),
        }),
      )
      break
    }
    case 'checkpoint':
      for (const [i, skill] of skills.entries()) {
        for (const v of shuffle([0, 1])) questions.push(question(place, checkpoint[i], v, skill))
      }
      break
    case 'dictation':
      for (const i of [0, 1, 2]) {
        const q = question(place, checkpoint[i], 0, 'Listening')
        questions.push({
          ...q,
          kind: 'dictation',
          choices: [],
          prompt: 'Write exactly what you hear.',
          answer: phrase(q.line),
        })
      }
      break
    case 'review': {
      const pool = poolFor(place, course[place].reviews)
      const fresh = shuffle(pool.filter((q) => !used.includes(q.id)))
      const rest = shuffle(pool.filter((q) => used.includes(q.id)))
      const order: Skill[] = ['Reading', 'Listening', 'Transfer']
      ;[...fresh, ...rest]
        .slice(0, 3)
        .forEach(({ pair, v }, j) => questions.push(question(place, pair, v, order[j])))
      break
    }
    case 'sampler':
      for (const theme of [0, 1, 2]) {
        const group = stops.filter((s) => course[s].theme === theme)
        skills.forEach((skill, i) => {
          const city = group[i % group.length]
          questions.push(question(city, draw(course[city].lessons).scene, i < 3 ? 0 : 1, skill))
        })
      }
      break
    case 'trial': {
      // Draw only from reserved material. Reusing an exhausted bank is practice.
      const pool = shuffle(stops.flatMap((s) => poolFor(s, course[s].trials)))
      const fresh = pool.filter((q) => !used.includes(q.id))
      rehearsal = fresh.length < 20
      const form = rehearsal ? pool : fresh
      form
        .slice(0, 20)
        .forEach(({ place, pair, v }, j) =>
          questions.push(question(place, pair, v, skills[Math.floor(j / 5)])),
        )
      break
    }
    default: {
      const cities = shuffle(stops)
      for (let j = 0; j < (mode === 'circuit' ? 9 : 20); j++) {
        const s = cities[j % cities.length]
        const i = (j + (mode === 'mock' ? 1 : 0)) % 4
        questions.push(
          question(
            s,
            draw(course[s].checkpoints)[i],
            Math.random() < 0.5 ? 0 : 1,
            mode === 'circuit' ? 'Transfer' : skills[i],
          ),
        )
      }
    }
  }
  return { mode, place, rank, questions, rehearsal, lesson }
}
