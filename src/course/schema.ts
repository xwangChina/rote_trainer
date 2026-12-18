import type { Place } from './world'

// Braces enclose the diagnostic word or phrase. Each pair is a short, contrasting
// set of complete utterances, with equivalent prompts in English.
export type Line = [spanish: string, english: string]
export type Pair = [Line, Line]
export type Lesson = {
  mission: string
  listen: string
  model: Line
  scene: Pair
  task: [instruction: string, correct: string, distractor: string]
  build: Line
  check: Line
  distractor: string
}
export type Checkpoint = [reading: Pair, listening: Pair, writing: Pair, transfer: Pair]
export type Topic = {
  id: string
  title: string
  theme: number
  concept: string
  rule: string
  help: string
  clue: string
  lessons: [Lesson, ...Lesson[]]
  checkpoints: [Checkpoint, ...Checkpoint[]]
  reviews: Pair[]
  trials: Pair[]
  transfer: Place
}
export type Course = Record<Place, Topic>
export const phrase = (line: Line) => line[0].replace(/[{}]/g, '')
export const target = (line: Line) => line[0].match(/{(.+?)}/)![1]
