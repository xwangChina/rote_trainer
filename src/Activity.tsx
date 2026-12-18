import { useState, useRef, useEffect } from 'react'
import { ArrowRight, Check, ChevronRight, CircleHelp, Eye, Lightbulb, RotateCcw, X } from 'lucide-react'
import { course } from './course/spanish'
import { phrase } from './course/schema'
import { places, pets, realms } from './course/world'
import { balance, finish, groupScores, rankOf, record, type Profile, type Attempt } from './engine'
import { modes, type Session, type Question } from './questions'
import { Landscape, Recorder, Speak, Sprite, stopAudio } from './ui'
import type { Start } from './Pages'
import { Focus, SpanishLine } from './Focus'
import { TrainingLink } from './Training'

type Props = {
  session: Session
  profile: Profile
  save: (p: Profile) => void
  start: Start
  close: () => void
  trials: () => void
}
type Outcome = { earned: number; rank: number; pass: boolean }
const accentKeys = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ']

function Correction({ q }: { q: Question }) {
  return (
    <div className="correction">
      <SpanishLine line={q.line} city={q.place} />
      <p>
        <Focus text={q.line[1]} city={q.place} />
      </p>
      <p>
        <Focus text={course[q.place].rule} city={q.place} />
      </p>
      <Speak text={phrase(q.line)} />
    </div>
  )
}

export function Activity({ session, profile: p, save, start, close, trials }: Props) {
  const { place, mode, questions, rank, rehearsal } = session
  const t = { ...course[place], ...session.lesson }
  const [step, setStep] = useState(-1)
  const [value, setValue] = useState('')
  const [words, setWords] = useState<number[]>([])
  const [answers, setAnswers] = useState<Attempt[]>([])
  const [hints, setHints] = useState(0)
  const [spanish, setSpanish] = useState(false)
  const [transcript, setTranscript] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [quitting, setQuitting] = useState(false)
  const [reveal, setReveal] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const q = questions[step]
  const field = ['lesson', 'dialogue', 'tutorial'].includes(mode)
  const trial = mode === 'trial' || mode === 'sampler'
  const multi = trial || mode === 'mixed' || mode === 'mock' || mode === 'circuit'
  const locked =
    trial ||
    mode === 'checkpoint' ||
    mode === 'review' ||
    mode === 'mixed' ||
    mode === 'mock' ||
    mode === 'circuit'
  const reviewNow = answers.length > step && !locked
  const title = mode === 'lesson' ? t.mission : modes[mode]
  const score = answers.filter((a) => a.credit && !a.support).length
  const total = questions.length
  const last = step === total - 1
  const name = p.pet < 0 ? 'Guide' : p.petName
  const sampleSize = p.attempts.filter((a) => a.mode === 'trial').length
  useEffect(() => {
    area.current?.closest('dialog')?.scrollTo(0, 0)
    if (step >= 0) area.current?.focus()
    return stopAudio
  }, [step, outcome])
  function advance(records: Attempt[]) {
    if (last) {
      const updated = finish(p, session, records)
      const result = updated.results.at(-1)!
      setOutcome({
        earned: balance(updated) - balance(p),
        rank: rankOf(updated) > rankOf(p) ? rankOf(updated) : 0,
        pass: result.pass,
      })
      save(updated)
      return
    }
    setValue('')
    setReveal(false)
    setWords([])
    setTranscript(false)
    setHints(0)
    setStep(step + 1)
  }
  function submit() {
    if (reviewNow) {
      advance(answers)
      return
    }
    if (!value.trim()) return
    const support = transcript || hints > 0
    stopAudio()
    const updated = [...answers, record(p, session, step, value, support)]
    setAnswers(updated)
    if (locked || mode === 'dialogue') advance(updated)
  }
  function chooseWord(i: number) {
    const next = words.includes(i) ? words.filter((n) => n !== i) : [...words, i]
    setWords(next)
    setValue(next.map((i) => q.choices[i]).join(' '))
  }
  const missed = answers
    .map((a, i) => ({ a, q: questions[i] }))
    .filter(({ a }) => !a.credit || a.support)
  const drills = [...new Set(missed.map(({ q }) => q.place))].slice(0, 2)
  function leave() {
    if (step < 0 || outcome) close()
    else setQuitting(true)
  }
  useEffect(() => {
    const dialog = area.current?.closest('dialog')
    function cancel(event: Event) {
      event.preventDefault()
      event.stopPropagation()
      leave()
    }
    dialog?.addEventListener('cancel', cancel)
    return () => dialog?.removeEventListener('cancel', cancel)
  })
  return (
    <div className="activity" ref={area} tabIndex={-1}>
      <button className="icon close" aria-label="Exit activity" onClick={leave}>
        <X />
      </button>
      {quitting ? (
        <div className="pad">
          <h2>Leave this activity?</h2>
          <p>
            Your current answers won’t be saved.
            {mode === 'trial' ? ' This trial form will count as seen.' : ''}
          </p>
          <div className="actions">
            <button className="primary" onClick={() => setQuitting(false)}>
              Keep going
            </button>
            <button className="secondary" onClick={close}>
              Leave activity
            </button>
          </div>
        </div>
      ) : outcome ? (
        <div className="pad result">
          <small>{title} · Complete</small>
          <h1>
            {outcome.rank
              ? realms[outcome.rank][0] + ' unlocked!'
              : field
                ? '¡Bien hecho!'
                : rehearsal
                  ? 'Practice complete'
                  : outcome.pass
                    ? '¡Muy bien!'
                    : 'Keep practising'}
          </h1>
          <div className="scorecard">
            {mode === 'dialogue' ? (
              <b>Speaking practice · Unscored</b>
            ) : mode === 'tutorial' ? (
              <b>
                {answers.filter((a) => a.credit).length} / {total} with your guide
              </b>
            ) : (
              <>
                <b>
                  {score} / {total} independent
                </b>
                <span>{answers.filter((a) => a.support).length} supported</span>
              </>
            )}
            {outcome.earned > 0 && <b>+{outcome.earned} stones</b>}
          </div>
          {rehearsal && (
            <p>Familiar form · {answers.filter((a) => a.credit).length} correct. Practice only.</p>
          )}
          {mode === 'checkpoint' && (
            <p>
              {outcome.pass ? (
                'You passed the checkpoint.'
              ) : (
                <>
                  Aim for <strong>6 independent answers</strong> to pass.
                </>
              )}{' '}
              Check your passport for the next review.
            </p>
          )}
          {mode === 'sampler' && (
            <p>
              {outcome.pass
                ? 'Ready for a breakthrough!'
                : 'You can practise first or take a trial directly.'}
            </p>
          )}
          {mode === 'trial' && !rehearsal && (
            <>
              <p>
                Reading, listening, writing and transfer ·{' '}
                {groupScores(answers)
                  .map((n) => n + '/5')
                  .join(' · ')}
              </p>
              <p>
                {outcome.pass
                  ? 'Trial passed. Your untested objectives remain unverified.'
                  : 'You need 17/20 and at least 3 in each group. Your realm is safe.'}
              </p>
            </>
          )}
          {mode === 'review' && (
            <p>{outcome.pass ? 'Delayed check passed.' : 'Try another review tomorrow.'}</p>
          )}
          {(mode === 'lesson' || mode === 'checkpoint' || mode === 'review') && (
            <TrainingLink city={place} profile={p} close={close} />
          )}
          <div className="actions">
            {mode === 'lesson' && (
              <button className="primary" onClick={() => start('checkpoint', place)}>
                Topic checkpoint <ArrowRight />
              </button>
            )}
            {mode === 'sampler' && (
              <button className="primary" onClick={trials}>
                Choose a trial
              </button>
            )}
            {mode === 'checkpoint' && !outcome.pass && (
              <button className="primary" onClick={() => start('checkpoint', place)}>
                <RotateCcw />
                Free retake
              </button>
            )}
            {mode === 'trial' && !outcome.pass && (
              <button className="primary" onClick={() => start('trial', place, rank)}>
                Another form
              </button>
            )}
            <button className={field || trial ? 'secondary' : 'primary'} onClick={close}>
              Done
            </button>
          </div>
          {trial && drills.length > 0 && (
            <>
              <h3>Suggested drills</h3>
              <div className="actions">
                {drills.map((s) => (
                  <button key={s} onClick={() => start('lesson', s)} className="secondary">
                    {course[s].concept}
                  </button>
                ))}
              </div>
            </>
          )}
          <h3>Review answers</h3>
          {answers.map((a, i) => (
            <details key={a.id}>
              <summary>
                {i + 1}. {a.support ? 'Supported' : a.credit ? 'Correct' : 'Try again'} ·{' '}
                {course[a.place].concept}
              </summary>
              <p>
                {mode === 'dialogue' ? 'Your reflection' : 'Your answer'} · {a.response}
              </p>
              <Correction q={questions[i]} />
            </details>
          ))}
        </div>
      ) : step < 0 ? (
        <>
          {!multi && <Landscape place={place} />}
          <div className="pad">
            <small>{multi ? 'Across all topics' : places[place].city + ' · ' + t.title}</small>
            <h1>{title}</h1>
            {field ? (
              <>
                <div className="example">
                  <small>Model phrase</small>
                  <h2>
                    <SpanishLine line={t.model} city={place} />
                  </h2>
                  <p>
                    <Focus text={t.model[1]} city={place} />
                  </p>
                  <div className="actions">
                    <Speak text={phrase(t.model)} />
                    <Speak text={phrase(t.model)} slow />
                  </div>
                </div>
                <p>
                  <Focus text={t.rule} city={place} />
                </p>
                {mode === 'dialogue' ? (
                  <p>
                    Imagine you’re at {places[place].venue}. Record or say four lines aloud, compare them
                    with the model and rate yourself. Speaking is unscored.
                  </p>
                ) : mode === 'tutorial' ? (
                  <p>
                    Work through four changes with {name}. These answers count as supported practice.
                  </p>
                ) : (
                  <p>Three short challenges, then a final check. No timer.</p>
                )}
              </>
            ) : (
              <>
                <p>
                  {mode === 'trial' ? (
                    realms[rank][0] +
                    ' · Score 17/20 with at least 3/5 in every group. Trials use the same pilot difficulty at each realm.'
                  ) : mode === 'sampler' ? (
                    'Four questions per theme. Aim for 9/12 or choose a trial directly.'
                  ) : mode === 'review' ? (
                    'Use the skill after a break. Answer 2 of 3 independently to pass.'
                  ) : mode === 'checkpoint' ? (
                    <>
                      Two questions each in reading, listening, writing and transfer. Get{' '}
                      <strong>6/8 independently</strong> to pass.
                    </>
                  ) : mode === 'dictation' ? (
                    'Write three short phrases. Punctuation and case are optional. Keep the accents.'
                  ) : mode === 'circuit' ? (
                    'One transfer challenge per city. Apply each rule in a different setting.'
                  ) : (
                    'Aim for 85% across 20 questions.'
                  )}
                </p>
                {trial ? (
                  <p>
                    No hints or transcripts. Feedback appears after submission. You can replay audio.
                  </p>
                ) : (
                  <p>
                    A transcript makes a listening question supported practice. Only{' '}
                    <strong>independent answers</strong> count.
                  </p>
                )}
                {mode === 'trial' && (
                  <p>
                    {rehearsal
                      ? 'The unseen pilot bank is exhausted. This repeat is supported practice and cannot award rank.'
                      : sampleSize
                        ? 'A fresh form from the reserved pilot bank.'
                        : 'This pilot has two fresh forms per learner.'}
                  </p>
                )}
              </>
            )}
            {(mode === 'lesson' || mode === 'checkpoint') && (
              <TrainingLink city={place} profile={p} close={close} />
            )}
            <button
              className="primary full"
              onClick={() => {
                if (mode === 'trial' && !rehearsal)
                  save({ ...p, seen: [...p.seen, ...questions.map((q) => q.family)] })
                setStep(0)
              }}
            >
              Start {field ? 'challenges' : total + ' questions'} <ArrowRight />
            </button>
          </div>
        </>
      ) : (
        <div className="pad">
          <small>
            {modes[mode]} · {step + 1} / {total}
          </small>
          <div className="progress">
            <i style={{ width: (100 * (step + 1)) / total + '%' }} />
          </div>
          <div className="subhead">
            {places[q.context].city} · {q.kind === 'speak' ? 'Speaking' : q.skill}
            {last && mode === 'lesson' ? ' · Final check' : ''}
          </div>
          <h2>
            <Focus text={q.prompt} city={q.place} />
          </h2>
          {q.skill === 'Listening' ? (
            <div className="example">
              <div className="actions">
                <Speak
                  text={phrase(q.line)}
                  slow={p.slow}
                  label={p.slow ? 'Play slowly' : 'Play audio'}
                />
                <Speak text={phrase(q.line)} slow={!p.slow} label={p.slow ? 'Normal' : 'Slow'} />
              </div>
              {!trial && !reviewNow && (
                <button className="link" onClick={() => setTranscript(true)}>
                  <Eye />
                  Show transcript · supported
                </button>
              )}
              {transcript && (
                <p>
                  <SpanishLine line={q.line} city={q.place} />
                </p>
              )}
            </div>
          ) : q.skill === 'Reading' ? (
            <div className="example quote" lang="es">
              <SpanishLine line={q.line} city={q.place} plain={trial} />
            </div>
          ) : (
            <div className="example">
              <strong>{trial ? q.line[1] : <Focus text={q.line[1]} city={q.place} />}</strong>
              {q.kind !== 'build' && q.kind !== 'speak' && (
                <div className="quote" lang="es">
                  <SpanishLine line={q.line} city={q.place} blank plain={trial} />
                </div>
              )}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            {q.kind === 'speak' ? (
              <>
                <Recorder key={step} />
                {!reveal ? (
                  <button type="button" className="secondary" onClick={() => setReveal(true)}>
                    Compare with model
                  </button>
                ) : (
                  <>
                    <Correction q={q} />
                    <div className="tokens">
                      {['I said it', 'Practise again'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={value === s}
                          onClick={() => setValue(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : q.kind === 'choice' ? (
              <div className="choices">
                {q.choices.map((c, i) => (
                  <button
                    type="button"
                    disabled={reviewNow}
                    key={c}
                    className={value === c ? 'chosen' : ''}
                    aria-pressed={value === c}
                    onClick={() => setValue(c)}
                  >
                    <span aria-hidden>{'ABC'[i]}</span>
                    <b>{c}</b>
                  </button>
                ))}
              </div>
            ) : q.kind === 'build' ? (
              <>
                <div className="word-tray">
                  {words.length === 0
                    ? 'Tap words in order'
                    : words.map((i) => (
                        <button key={i} type="button" disabled={reviewNow} onClick={() => chooseWord(i)}>
                          {q.choices[i]}
                        </button>
                      ))}
                </div>
                <div className="tokens">
                  {q.choices.map((w, i) => (
                    <button
                      type="button"
                      key={i}
                      disabled={reviewNow || words.includes(i)}
                      onClick={() => chooseWord(i)}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <input
                  ref={input}
                  aria-label="Spanish answer"
                  maxLength={150}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  disabled={reviewNow}
                  placeholder="Type in Spanish"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
                <div className="tokens accents">
                  {accentKeys.map((c) => (
                    <button
                      type="button"
                      key={c}
                      disabled={reviewNow}
                      onClick={() => {
                        const el = input.current!
                        const pos = el.selectionStart ?? value.length
                        setValue(value.slice(0, pos) + c + value.slice(el.selectionEnd ?? pos))
                        el.focus()
                        requestAnimationFrame(() => el.setSelectionRange(pos + 1, pos + 1))
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </>
            )}
            {!locked && !reviewNow && mode !== 'dialogue' && (
              <>
                <button
                  type="button"
                  className="link"
                  onClick={() => setHints(hints + 1)}
                  disabled={hints >= 2}
                >
                  <Lightbulb />
                  {hints ? 'Explain the rule' : 'Ask ' + name + ' for a hint'} · supported
                </button>
                {(hints > 0 || mode === 'tutorial') && (
                  <div className="hint">
                    {p.pet >= 0 && <Sprite index={p.pet} size={60} />}
                    <div>
                      <b>{name}</b>
                      <p>
                        <Focus
                          city={place}
                          text={
                            spanish
                              ? t.help
                              : hints > 1
                                ? t.rule
                                : (p.pet >= 0 ? pets[p.pet].tip + ' ' : '') + t.clue
                          }
                        />
                      </p>
                      <button className="link" type="button" onClick={() => setSpanish(!spanish)}>
                        {spanish ? 'English' : 'En español'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
            {reviewNow && (
              <div className="feedback" aria-live="polite">
                <h3>
                  {answers[step].credit ? (
                    <>
                      <Check />
                      ¡Correcto!
                    </>
                  ) : (
                    <>
                      <CircleHelp />
                      Let’s check the rule
                    </>
                  )}
                </h3>
                <Correction q={q} />
              </div>
            )}
            <button
              type="submit"
              className="primary full"
              disabled={
                !value.trim() || (!reviewNow && q.kind === 'build' && words.length !== q.choices.length)
              }
            >
              {reviewNow || locked || mode === 'dialogue'
                ? last
                  ? 'Finish'
                  : 'Continue'
                : 'Check answer'}
              <ChevronRight />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
