import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  BookA,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  GraduationCap,
  Languages,
  Lightbulb,
  MapPin,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { places, realms, stops, type Place } from './course/world'
import { course } from './course/spanish'
import { training } from './course/training'
import { illustrations, termSpeech, vocabulary, type Picture, type Term } from './course/vocabulary'
import { phrase } from './course/schema'
import { best, rankOf, type Profile, type TrainingProgress } from './engine'
import type { Start } from './Pages'
import { Focus, SpanishLine } from './Focus'
import { Speak, stopAudio } from './ui'
import { normalize, skills } from './questions'
import {
  allWords,
  cityProgress,
  emptyProgress,
  grammarRound,
  practiceRound,
  wordRound,
  type Section,
  type Task,
  type Word,
} from './trainingTasks'

const sections = { words: 'Vocabulary', grammar: 'Grammar', practice: 'Practice test' }
const ground = (city: Place, tab: Section = 'words') =>
  '#vocabulary/' + city + (tab === 'words' ? '' : '/' + tab)
const subsection = (route: string): Section =>
  route === 'grammar' || route === 'practice' ? route : 'words'

export function TrainingLink({
  city,
  profile,
  close,
}: {
  city: Place
  profile: Profile
  close?: () => void
}) {
  const progress = profile.training?.[city]
  const status = progress && cityProgress(city, progress)
  return (
    <a className="ground-link" href={ground(city)} onClick={close}>
      <GraduationCap />
      <span>
        {places[city].city} training ground
        <em>
          {status?.complete
            ? 'Training complete · Review for free'
            : status
              ? 'Vocabulary ' + status.words.join('/') + ' · Grammar ' + status.grammar.join('/')
              : 'Vocabulary & grammar · Free'}
        </em>
      </span>
      <ChevronRight />
    </a>
  )
}

function ClockFace({ hour }: { hour: number }) {
  return (
    <svg viewBox="0 0 120 120" className="clock-face">
      <circle cx="60" cy="60" r="55" fill="#ecc176" stroke="#975424" strokeWidth="2" />
      <circle cx="60" cy="60" r="49" fill="#fffdf3" stroke="#b37c3a" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => {
        const angle = ((i + 1) * Math.PI) / 6
        return (
          <text
            key={i}
            x={60 + Math.sin(angle) * 39}
            y={64 - Math.cos(angle) * 39}
            textAnchor="middle"
            fill="#153d48"
            fontSize="12"
            fontWeight="900"
          >
            {i + 1}
          </text>
        )
      })}
      <g strokeLinecap="round">
        <path
          d="M60 60 V38"
          stroke="#0a4c55"
          strokeWidth="6"
          style={{ transform: 'rotate(' + hour * 30 + 'deg)' }}
        />
        <path
          d="M60 60 V30"
          stroke="#a04512"
          strokeWidth="3"
          style={{ transform: 'rotate(' + (hour % 1) * 360 + 'deg)' }}
        />
      </g>
      <circle cx="60" cy="60" r="4" fill="#f3bf59" stroke="#82400b" strokeWidth="2" />
    </svg>
  )
}

function Art({ picture, visual }: { picture: Picture; visual?: Term[2] }) {
  if (typeof visual === 'object')
    return (
      <span aria-hidden className="word-art">
        <ClockFace hour={visual.hour} />
      </span>
    )
  const count = visual === 2 ? 2 : 1
  const n = illustrations.indexOf(typeof visual === 'string' ? visual : picture)
  return (
    <span aria-hidden className={'word-art count-' + count}>
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            backgroundImage: 'url(/words-' + (Math.floor(n / 16) + 1) + '.webp)',
            backgroundPosition: ((n % 4) * 100) / 3 + '% ' + ((Math.floor(n / 4) % 4) * 100) / 3 + '%',
          }}
        />
      ))}
    </span>
  )
}

function AudioPair({ text, slow = false }: { text: string; slow?: boolean }) {
  return (
    <div className="training-audio">
      <Speak text={text} slow={slow} label={slow ? 'Slow' : 'Listen'} />
      <Speak text={text} slow={!slow} label={slow ? 'Normal' : 'Slow'} />
    </div>
  )
}

type LaneProps = { city: Place; progress: TrainingProgress; begin: (tasks: Task[]) => void }
const searchable = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

function WordBook({ city, progress, begin }: LaneProps) {
  const words = allWords(city)
  const cards = vocabulary[city]
  const [selected, select] = useState<Word>(
    () => words.find((w) => !progress.words.includes(w.term[0])) ?? words[0],
  )
  const [query, search] = useState('')
  const face = useRef<HTMLDivElement>(null)
  const { term, card } = selected
  const index = words.findIndex((w) => w.term === term)
  const ready = words.every((w) => progress.words.includes(w.term[0]))
  const matches = cards.filter((c) =>
    c.forms.some((t) => searchable(t[0] + ' ' + t[1]).includes(searchable(query.trim()))),
  )
  function choose(word: Word) {
    stopAudio()
    select(word)
  }
  function change(step: number) {
    choose(words[(index + step + words.length) % words.length])
  }
  return (
    <div className="word-book">
      <div className="panel word-face" ref={face}>
        <div className="row">
          <small>
            Word {index + 1} of {words.length}
          </small>
          <span className="word-status">
            {progress.words.includes(term[0]) ? (
              <>
                <Check size={16} /> Recalled
              </>
            ) : (
              'Learning'
            )}
          </span>
        </div>
        <div className="flip-row">
          <button aria-label="Previous word" onClick={() => change(-1)}>
            <ChevronLeft />
          </button>
          <Art key={term[0]} picture={card.picture} visual={term[2]} />
          <button aria-label="Next word" onClick={() => change(1)}>
            <ChevronRight />
          </button>
        </div>
        <div aria-live="polite">
          <h2 lang="es">{term[0]}</h2>
          <p>{term[1]}</p>
        </div>
        <AudioPair text={termSpeech(term)} />
        {card.forms.length > 1 && (
          <div className="word-forms" role="group" aria-label="Compare forms">
            {card.forms.map((t) => (
              <button
                key={t[0]}
                lang="es"
                aria-pressed={term === t}
                onClick={() => choose({ card, term: t })}
              >
                {t[0]}
              </button>
            ))}
          </div>
        )}
        <div className="memory-note">
          <Lightbulb />
          <p>
            <Focus text={card.tip} city={city} />
          </p>
        </div>
        <div className="training-actions">
          <button className="primary" onClick={() => begin(wordRound(city, progress, selected))}>
            {ready ? 'Review words' : 'Practise words'}
            <ArrowRight />
          </button>
          <a className="link" href={ground(city, 'grammar')}>
            Grammar <ChevronRight />
          </a>
        </div>
      </div>
      <div className="panel word-index">
        <div className="row">
          <h2>Word list</h2>
          <b>{cards.length} cards</b>
        </div>
        <label className="word-search">
          <Search size={18} />
          <input
            aria-label="Search this word list"
            placeholder="Search Spanish or English"
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="word-list">
          {!matches.length && <p>No words found in {places[city].city}. Try another word or city.</p>}
          {matches.map((c) => {
            const t = c.forms.find((t) =>
              searchable(t[0] + ' ' + t[1]).includes(searchable(query.trim())),
            )!
            const preview = c === card && !query ? term : t
            const done = c.forms.every((form) => progress.words.includes(form[0]))
            return (
              <button
                key={c.forms[0][0]}
                onClick={() => {
                  choose({ card: c, term: t })
                  if (window.matchMedia('(max-width: 760px)').matches)
                    face.current?.scrollIntoView({ block: 'start' })
                }}
                aria-current={c === card ? 'true' : undefined}
              >
                <Art picture={c.picture} visual={preview[2]} />
                <span>
                  <b lang="es">{preview[0]}</b>
                  <span>{preview[1]}</span>
                </span>
                {done ? <Check size={18} aria-label="Recalled" /> : <ChevronRight size={17} />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Grammar({ city, progress, begin }: LaneProps) {
  return (
    <div className="grammar-book">
      <div className="panel">
        <div className="row">
          <h2>{course[city].concept}</h2>
          <button className="primary" onClick={() => begin(grammarRound(city, progress))}>
            Practise grammar <ArrowRight />
          </button>
        </div>
        <p>
          <Focus city={city} text={course[city].rule} />
        </p>
      </div>
      {training[city].patterns.map((p, i) => (
        <section key={p.title} className="panel">
          <small>Pattern {i + 1}</small>
          <h2>{p.title}</h2>
          <p>
            <Focus city={city} text={p.note} />
          </p>
          <div className="pattern-examples">
            {p.examples.map((l) => (
              <div key={l[0]}>
                <div className="quote">
                  <SpanishLine line={l} city={city} />
                </div>
                <p>{l[1]}</p>
                <AudioPair text={phrase(l)} />
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="training-actions">
        <button className="primary" onClick={() => begin(grammarRound(city, progress))}>
          Start grammar drill <ArrowRight />
        </button>
        <a className="link" href={ground(city, 'practice')}>
          Practice test <ChevronRight />
        </a>
      </div>
    </div>
  )
}

function CheckpointGoal({ city, profile }: { city: Place; profile: Profile }) {
  const next = rankOf(profile) + 1
  const destinations = stops.filter((s) => places[s].rank === next).map((s) => places[s].city)
  const goal = destinations.length
    ? 'Unlock ' + new Intl.ListFormat('en-GB').format(destinations)
    : realms[next]?.[0]
  return (
    <div className="checkpoint-goal">
      <strong>
        {places[city].city} checkpoint ·{' '}
        {profile.results.some((r) => r.place === city && r.mode === 'checkpoint')
          ? 'Best ' + best(profile, city) + '/8'
          : 'Not taken yet'}
      </strong>
      {goal && (
        <p>
          <b>{goal}</b> · <Focus city={city} text={realms[next][2]} />
        </p>
      )}
    </div>
  )
}

function Paper({
  city,
  profile,
  progress,
  begin,
  checkpoint,
}: LaneProps & { profile: Profile; checkpoint: () => void }) {
  const last = progress.practice
  return (
    <div className="panel training-paper">
      <small>
        {places[city].city} · {course[city].title}
      </small>
      <h2>Get ready for your checkpoint</h2>
      <p>
        Try eight sentences with feedback after each answer. This practice won’t change your realm or
        passport.
      </p>
      <div className="paper-skills">
        {skills.map((s, i) => (
          <div key={s}>
            <b>{s}</b>
            <p>
              {
                [
                  'Match the meaning',
                  'Understand a voice note',
                  'Write the missing form',
                  'Use the rule in ' + places[course[city].transfer].city,
                ][i]
              }
            </p>
            {last && <strong>{2 - last.missed.filter((k) => k === s).length} / 2</strong>}
          </div>
        ))}
      </div>
      {last && (
        <p>
          <b>Last practice · {last.score}/8.</b>{' '}
          {last.missed.length
            ? 'Review ' + [...new Set(last.missed)].join(' and ') + ' before the checkpoint.'
            : last.transcripts
              ? 'Try listening again without the Spanish text.'
              : 'All eight correct. Try the scored checkpoint.'}
        </p>
      )}
      <CheckpointGoal city={city} profile={profile} />
      <div className="training-actions">
        <button className="primary" onClick={() => begin(practiceRound(city))}>
          {last ? 'Repeat practice test' : 'Start practice test'}
          <ArrowRight />
        </button>
        <button className="secondary" onClick={checkpoint}>
          <Flag />
          Topic checkpoint
        </button>
      </div>
    </div>
  )
}

type QuizProps = {
  city: Place
  profile: Profile
  lane: Section
  tasks: Task[]
  progress: TrainingProgress
  save: (next: TrainingProgress) => void
  close: () => void
  start: Start
  begin: (t: Task[]) => void
}

function Quiz({ city, profile, lane, tasks, progress, save, close, start, begin }: QuizProps) {
  const [step, setStep] = useState(0)
  const [value, setValue] = useState('')
  const [responses, setResponses] = useState<boolean[]>([])
  const [showText, setShowText] = useState(false)
  const [transcripts, setTranscripts] = useState(0)
  const current = tasks[step]
  const checked = responses.length > step
  const field = useRef<HTMLInputElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  useEffect(() => {
    prompt.current?.focus({ preventScroll: true })
    const panel = prompt.current?.closest('.practice-card')
    if (panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView()
    return stopAudio
  }, [step])
  useEffect(() => {
    if (checked) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [checked])
  const score = responses.filter(Boolean).length
  const mistakes = tasks.filter((_, i) => responses[i] === false)
  const last = step === tasks.length - 1
  const completed = cityProgress(city, progress)[lane]
  const done = completed[0] === completed[1]
  function check() {
    if (!value.trim() || checked) return
    stopAudio()
    const right = normalize(value) === normalize(current.answer)
    setResponses([...responses, right])
    if (lane === 'practice') {
      if (last)
        save({
          ...progress,
          practice: {
            score: score + Number(right),
            transcripts,
            missed: [...mistakes, ...(right ? [] : [current])].map((t) => t.skill),
          },
        })
    } else if (right && !progress[lane].includes(current.key)) {
      save({ ...progress, [lane]: [...progress[lane], current.key] })
    }
  }
  function advance() {
    setStep(step + 1)
    setShowText(false)
    setValue('')
  }
  const cover = (
    <div className="row">
      <small>
        {sections[lane]} · {places[city].city}
      </small>
      <button aria-label="Close practice" className="back-review" onClick={close}>
        <X size={20} />
      </button>
    </div>
  )
  if (!current)
    return (
      <div className="panel practice-card">
        {cover}
        <h2 tabIndex={-1} ref={prompt}>
          {score} / {tasks.length} correct
        </h2>
        {mistakes.length > 0 ? (
          <>
            <p>Practise these again</p>
            {mistakes.map((t) => (
              <div className="missed" key={t.key}>
                {t.word ? (
                  <b>
                    {t.word.term[0]} · {t.word.term[1]}
                  </b>
                ) : (
                  <span>
                    <SpanishLine line={t.line!} city={city} /> · {t.line![1]}
                  </span>
                )}
                <Speak text={t.word ? termSpeech(t.word.term) : phrase(t.line!)} />
              </div>
            ))}
          </>
        ) : (
          <p>
            {done
              ? 'All tasks in this section complete.'
              : 'Good work. Continue with the remaining words.'}
          </p>
        )}
        {lane === 'practice' && transcripts > 0 && (
          <p>
            You used the Spanish text for <strong>{transcripts} of 2</strong> listening questions. On the
            scored checkpoint only independent answers count.
          </p>
        )}
        {lane === 'practice' && <CheckpointGoal city={city} profile={profile} />}
        <div className="training-actions">
          {lane === 'practice' && (
            <button className="primary" onClick={() => start('checkpoint', city)}>
              Topic checkpoint <Flag />
            </button>
          )}
          {lane !== 'practice' && done && (
            <a className="primary" href={ground(city, lane === 'words' ? 'grammar' : 'practice')}>
              {lane === 'words' ? 'Explore grammar' : 'Practice test'} <ArrowRight />
            </a>
          )}
          {(!done || lane === 'practice' || mistakes.length > 0) && (
            <button
              className={lane === 'practice' ? 'secondary' : 'primary'}
              onClick={() => {
                if (lane === 'practice') begin(practiceRound(city))
                else if (lane === 'grammar') begin(grammarRound(city, progress))
                else begin(wordRound(city, progress, mistakes[0]?.word ?? allWords(city)[0]))
              }}
            >
              <RotateCcw />
              {lane === 'words' ? 'Next round' : 'Try again'}
            </button>
          )}
          <button className="link" onClick={close}>
            Back to {sections[lane].toLowerCase()}
          </button>
        </div>
      </div>
    )

  const { word, line, skill } = current
  const listening = skill === 'Listening'
  const clip = word ? termSpeech(word.term) : phrase(line!)
  const showArt = word && (!listening || checked)
  return (
    <div className="panel practice-card">
      {cover}
      <div className="progress">
        <i style={{ width: (100 * (step + Number(checked))) / tasks.length + '%' }} />
      </div>
      <small>
        {step + 1} / {tasks.length} ·{' '}
        {skill === 'Transfer' ? 'Transfer to ' + places[course[city].transfer].city : skill}
      </small>
      <h2 ref={prompt} tabIndex={-1}>
        <Focus city={city} text={current.prompt} />
      </h2>
      {showArt && (
        <div className="recall-visual">
          <Art picture={word.card.picture} visual={word.term[2]} />
          <b>{word.term[1]}</b>
        </div>
      )}
      {listening ? (
        <div className="example">
          <AudioPair text={clip} slow={profile.slow} />
          {!checked && !showText && (
            <button
              className="link"
              onClick={() => {
                setShowText(true)
                setTranscripts(transcripts + 1)
              }}
            >
              Show Spanish text
            </button>
          )}
          {showText && !checked && (
            <p lang="es">{line ? <SpanishLine line={line} city={city} /> : clip}</p>
          )}
        </div>
      ) : (
        line && (
          <div className="example">
            {skill !== 'Reading' && (
              <p>
                <Focus text={line[1]} city={city} />
              </p>
            )}
            <div className="quote">
              <SpanishLine line={line} city={city} blank={skill !== 'Reading'} />
            </div>
          </div>
        )
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (checked) advance()
          else check()
        }}
      >
        {current.choices.length ? (
          <div className="choices">
            {current.choices.map((choice, i) => (
              <button
                type="button"
                disabled={checked}
                className={value === choice ? 'chosen' : ''}
                aria-pressed={value === choice}
                onClick={() => setValue(choice)}
                key={choice}
              >
                <span aria-hidden>{'ABC'[i]}</span>
                {choice}
              </button>
            ))}
          </div>
        ) : (
          <>
            <input
              ref={field}
              value={value}
              disabled={checked}
              lang="es"
              onChange={(e) => setValue(e.target.value)}
              aria-label="Spanish answer"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Type the missing Spanish"
            />
            <div className="tokens accents">
              {[...'áéíóúüñ'].map((c) => (
                <button
                  disabled={checked}
                  type="button"
                  key={c}
                  onClick={() => {
                    const el = field.current!
                    el.setRangeText(c, el.selectionStart!, el.selectionEnd!, 'end')
                    setValue(el.value)
                    el.focus()
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}
        {checked && (
          <div ref={feedback} className="feedback" aria-live="polite">
            <h3>{responses[step] ? '¡Correcto!' : 'Try this connection'}</h3>
            {word ? (
              <p>
                <strong className="focus-form" lang="es">
                  {word.term[0]}
                </strong>{' '}
                · {word.term[1]}
              </p>
            ) : (
              <>
                <div className="quote">
                  <SpanishLine city={city} line={line!} />
                </div>
                <p>{line![1]}</p>
              </>
            )}
            <p>
              <Focus city={city} text={current.note} />
            </p>
            {!listening && <AudioPair text={clip} />}
          </div>
        )}
        <button className="primary full" type="submit" disabled={!value.trim()}>
          {checked ? (last ? 'See results' : 'Continue') : 'Check answer'}
          <ChevronRight />
        </button>
      </form>
    </div>
  )
}

export function Training({
  route,
  profile,
  save,
  start,
}: {
  route: string
  profile: Profile
  save: (p: Profile) => void
  start: Start
}) {
  const [, dest, section] = route.split('/')
  const city = stops.find((s) => s === dest) ?? 'london'
  const lane = subsection(section)
  const progress = profile.training?.[city] ?? emptyProgress
  const status = cityProgress(city, progress)
  const [round, setRound] = useState<Task[] | null>(null)
  const [roundId, setRoundId] = useState(0)
  function begin(next: Task[] | null) {
    stopAudio()
    setRoundId((id) => id + 1)
    setRound(next)
    window.scrollTo(0, 0)
  }
  function update(next: TrainingProgress) {
    save({ ...profile, training: { ...profile.training, [city]: next } })
  }
  const props = { city, progress, begin }
  const checkpoint = () => start('checkpoint', city)
  return (
    <main className="page training">
      <div className="training-head">
        <div>
          <small>Training ground · {course[city].title}</small>
          <h1>{places[city].city}</h1>
        </div>
        <div className="training-actions">
          <label className="city-select">
            <MapPin size={17} />
            <select
              aria-label="Training city"
              value={city}
              onChange={(e) => (location.hash = ground(e.target.value as Place, lane))}
            >
              {stops.map((s) => (
                <option key={s} value={s}>
                  {places[s].city}
                </option>
              ))}
            </select>
          </label>
          <button className="secondary" onClick={checkpoint}>
            <Flag />
            Checkpoint
          </button>
        </div>
      </div>
      <div className="training-tabs" role="group" aria-label="Training activities">
        {(Object.keys(sections) as Section[]).map((s, i) => {
          const Icon = [BookA, Languages, GraduationCap][i]
          const [count, total] = status[s]
          return (
            <a
              key={s}
              aria-current={lane === s ? 'page' : undefined}
              href={ground(city, s)}
              onClick={() => begin(null)}
            >
              <Icon />
              {sections[s]}
              <span>
                {count === total ? <Check size={16} aria-label="Complete" /> : count + ' / ' + total}
              </span>
            </a>
          )
        })}
      </div>
      {status.complete && !round && (
        <div className="training-ready">
          <Check />
          All three sections complete. Take the scored checkpoint to progress.
        </div>
      )}
      {round ? (
        <Quiz
          key={roundId}
          {...props}
          tasks={round}
          save={update}
          lane={lane}
          close={() => begin(null)}
          start={start}
          profile={profile}
        />
      ) : lane === 'words' ? (
        <WordBook {...props} />
      ) : lane === 'grammar' ? (
        <Grammar {...props} />
      ) : (
        <Paper {...props} profile={profile} checkpoint={checkpoint} />
      )}
      {!round && (
        <div className="training-foot">
          <a href="#study" className="link">
            <ChevronLeft />
            Study
          </a>
          <button className="link" onClick={() => start('lesson', city)}>
            {places[city].city} lesson <ChevronRight />
          </button>
        </div>
      )}
    </main>
  )
}
