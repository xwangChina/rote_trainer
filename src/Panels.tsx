import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Flag,
  LockKeyhole,
  Plus,
  Sparkles,
  Trophy,
  UserRound,
  X,
} from 'lucide-react'
import { course, deckExamples, treeExamples } from './course/spanish'
import { phrase } from './course/schema'
import { places, pets, realms, stops, type Place } from './course/world'
import { best, balance, progress, nextReview, rankOf, transact, type Profile } from './engine'
import { skills } from './questions'
import { Landscape, Recorder, Speak, Sprite } from './ui'
import { products, reusable, available, type Product, type Start } from './Pages'
import { TrainingLink } from './Training'
import { Focus } from './Focus'

export function Destination({
  p,
  s,
  start,
  trials,
}: {
  p: Profile
  s: Place
  start: Start
  trials: () => void
}) {
  const rank = rankOf(p)
  const { city, venue, en, rank: need } = places[s]
  const locked = need > rank
  const t = course[s]
  return (
    <>
      <Landscape place={s} />
      <div className="pad">
        <small>
          {t.title} · {venue} ({en})
        </small>
        <h1>{city}</h1>
        <h3>{t.lessons[0].mission}</h3>
        <p>{t.concept} · Three challenges and an independent check</p>
        <TrainingLink city={s} profile={p} />
        {locked && (
          <div className="example">
            <h3>
              <LockKeyhole />
              Unlock at {realms[need][0]}
            </h3>
            <p>{realms[need][2]} You can study this topic now.</p>
            <button className="link" onClick={trials}>
              See realm trials <ArrowRight />
            </button>
          </div>
        )}
        <button className="primary full" onClick={() => start('lesson', s)}>
          <BookOpen />
          {locked ? 'Study for free' : 'Start lesson'}
          <ArrowRight />
        </button>
        {!locked && (
          <div className="actions">
            <button className="secondary" onClick={() => start('checkpoint', s)}>
              <Flag />
              Checkpoint {best(p, s) > 0 && ' · ' + best(p, s) + '/8'}
            </button>
            {(nextReview(p, s) ?? Infinity) <= Date.now() && (
              <button className="secondary" onClick={() => start('review', s)}>
                Review due
              </button>
            )}
            {rank >= 2 && (
              <button className="secondary" onClick={() => start('dialogue', s)}>
                Role-play
              </button>
            )}
            {rank >= 4 && (
              <button className="secondary" onClick={() => start('dictation', s)}>
                Dictation
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export function Realms({ p, start }: { p: Profile; start: Start }) {
  const rank = rankOf(p)
  const { passed, strong, checks, themes } = progress(p)
  const [goal, setGoal] = useState(Math.min(rank + 1, checks === 9 ? 5 : 4))
  return (
    <div className="pad">
      <small>
        Realm {rank + 1} of 6 · {realms[rank][1]}
      </small>
      <h1>{realms[rank][0]}</h1>
      <p>
        {passed.length} topics passed · {strong.length} at 7/8 or higher across {themes} themes ·{' '}
        {checks} delayed checks passed
      </p>
      <section className="example">
        <h2>Free placement</h2>
        <p>
          Try a 12-question sampler or go straight to a breakthrough trial. You keep your realm if you
          miss the target.
        </p>
        <button className="secondary" onClick={() => start('sampler')}>
          Try the sampler <ArrowRight />
        </button>
        <label className="field">
          Choose a trial
          <select value={goal} onChange={(e) => setGoal(+e.target.value)}>
            {realms.map(
              ([name], i) =>
                i > 0 && (
                  <option key={i} value={i} disabled={i === 5 && checks < 9}>
                    {name}
                    {i === 5 && checks < 9 ? ' · 9 delayed checks needed' : ''}
                  </option>
                ),
            )}
          </select>
        </label>
        <button className="primary" onClick={() => start('trial', 'london', goal)}>
          <Trophy />
          Take trial
        </button>
      </section>
      <h2>Your route</h2>
      {realms.map(([name, cn, rule], i) => (
        <div className="realm-row" key={name}>
          {rank >= i ? <Check /> : <LockKeyhole />}
          <div>
            <h3>
              {name} · {cn}
            </h3>
            <p>{rule}</p>
          </div>
        </div>
      ))}
      <div className="actions">
        {rank >= 4 && (
          <button className="secondary" onClick={() => start('mixed')}>
            Mixed test
          </button>
        )}
        {rank === 5 && (
          <button className="primary" onClick={() => start('circuit')}>
            World circuit
          </button>
        )}
      </div>
    </div>
  )
}

type EditProps = {
  p: Profile
  save: (next: Profile) => void
  profiles: Profile[]
  add: () => void
  guide: boolean
  starting: boolean
  trials: () => void
}
export function ProfileEditor({ p, save, profiles, add, guide, starting, trials }: EditProps) {
  const [draft, setDraft] = useState(p)
  return (
    <div className="pad">
      <small>{starting ? 'Before you set off' : guide ? 'Spirit sanctuary' : 'Local profile'}</small>
      <h1>{starting ? 'Meet your guide' : guide ? 'Your companion' : 'Explorer settings'}</h1>
      {guide && (
        <>
          <p>
            Start in London or Ibiza. Pass a checkpoint with 6/8 to open Mexico City and Paris. Every
            topic is free in Study.
          </p>
          <button className="link" onClick={trials}>
            <Trophy />
            Placement & realm trials
          </button>
        </>
      )}
      {!guide && (
        <>
          <label className="field">
            Explorer name
            <input
              value={draft.name}
              maxLength={24}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          <div className="picker">
            {['Isla', 'Leo', 'Alba'].map((name, i) => (
              <button
                type="button"
                aria-label={'Avatar ' + name}
                aria-pressed={draft.avatar === i}
                key={i}
                onClick={() => setDraft({ ...draft, avatar: i })}
              >
                <Sprite index={i + 3} />
              </button>
            ))}
          </div>
        </>
      )}
      <h3>Choose a Spirit Pet</h3>
      <div className="picker">
        {pets.map(({ name }, i) => (
          <button
            key={i}
            aria-pressed={draft.pet === i}
            onClick={() => setDraft({ ...draft, pet: i, petName: i === p.pet ? p.petName : name })}
          >
            <Sprite index={i} />
            {name}
          </button>
        ))}
      </div>
      {draft.pet >= 0 && (
        <>
          <p>
            {pets[draft.pet].type} · {pets[draft.pet].style}
          </p>
          <label className="field">
            Pet name
            <input
              value={draft.petName}
              maxLength={18}
              onChange={(e) => setDraft({ ...draft, petName: e.target.value })}
            />
          </label>
        </>
      )}
      {!starting && !guide && (
        <>
          <label className="switch">
            <input
              type="checkbox"
              checked={draft.slow}
              onChange={(e) => setDraft({ ...draft, slow: e.target.checked })}
            />
            Slow listening by default
          </label>
          <label className="switch">
            <input
              type="checkbox"
              checked={draft.reduced}
              onChange={(e) => setDraft({ ...draft, reduced: e.target.checked })}
            />
            Reduce motion
          </label>
        </>
      )}
      <button
        className="primary full"
        onClick={() =>
          save({
            ...draft,
            ready: true,
            name: draft.name.trim() || 'Explorer',
            petName: draft.petName.trim() || pets[draft.pet]?.name || '',
          })
        }
      >
        {starting ? 'Begin adventure' : 'Save changes'} <ArrowRight />
      </button>
      {!starting && draft.pet >= 0 && (
        <button className="link" onClick={() => setDraft({ ...draft, pet: -1, petName: '' })}>
          <X />
          Release pet
        </button>
      )}
      {!starting && !guide && (
        <>
          <h3>Profiles on this browser</h3>
          <p>Each explorer has separate progress. Clearing site data removes these profiles.</p>
          {profiles.map((item) => (
            <button
              key={item.id}
              className="profile-link"
              disabled={p.id === item.id}
              onClick={() => save(item)}
            >
              <UserRound />
              {item.name}
              {p.id === item.id ? <Check /> : <ChevronRight />}
            </button>
          ))}
          <button className="link" onClick={add}>
            <Plus />
            New profile
          </button>
        </>
      )}
    </div>
  )
}

function Tree() {
  const [speaker, setSpeaker] = useState('Me')
  const [branch, setBranch] = useState(0)
  const [alt, setAlt] = useState(0)
  const example = speaker + ' ' + treeExamples[branch][alt]
  return (
    <>
      <p>What do you like? Change the speaker, then choose a branch.</p>
      <div className="tokens">
        {['Me', 'Nos'].map((s) => (
          <button key={s} aria-pressed={speaker === s} onClick={() => setSpeaker(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="tokens">
        {['An action', 'One thing', 'Several things'].map((s, i) => (
          <button key={s} aria-pressed={branch === i} onClick={() => setBranch(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className="example">
        <h2>{example}</h2>
        <Speak key={example} text={example} />
      </div>
      <p>
        <Focus city="ibiza" text={course.ibiza.rule} />
      </p>
      <button className="secondary" onClick={() => setAlt(1 - alt)}>
        Another example
      </button>
    </>
  )
}
function Deck() {
  const [card, setCard] = useState(0)
  const [back, setBack] = useState(false)
  const cards = [
    ...deckExamples,
    ...stops.flatMap((s) => course[s].lessons.map((l) => [phrase(l.model), l.model[1]])),
  ]
  return (
    <>
      <p>
        Card {card + 1} / {cards.length} · Say your version, then flip.
      </p>
      <button className="example flashcard" onClick={() => setBack(!back)}>
        <h2>{cards[card][back ? 0 : 1]}</h2>Flip card
      </button>
      <div className="actions">
        <Speak text={cards[card][0]} />
        <Speak text={cards[card][0]} slow />
        <button
          className="primary"
          onClick={() => {
            setBack(false)
            setCard((card + 1) % cards.length)
          }}
        >
          Next <ChevronRight />
        </button>
      </div>
      <Recorder key={card} />
    </>
  )
}

export function ProductPanel({
  p,
  item,
  save,
  start,
}: {
  p: Profile
  item: Product
  save: (p: Profile) => void
  start: Start
}) {
  const { name, cost, description } = products[item]
  const has = available(p, item)
  const canBuy = balance(p) >= cost
  const rows = p.attempts.filter((a) => !a.support)
  function buy() {
    if (!canBuy) return
    const key = reusable(item) ? item : item + '/' + crypto.randomUUID()
    const paid = transact(p, { key, label: name, amount: -cost, time: Date.now() })
    save(paid)
    if (item === 'mock' || item === 'tutorial') start(item, 'ibiza')
  }
  return (
    <div className="pad">
      <small>Satchel · {has ? 'Owned' : reusable(item) ? 'Permanent unlock' : 'One session'}</small>
      <h1>{name}</h1>
      {!has ? (
        <>
          <p>{description}</p>
          {item === 'report' && (
            <p>{rows.length} independent responses so far. Reopen this report free at any time.</p>
          )}
          <div className="example">
            <h3>{cost} Spirit Stones</h3>
            <p>
              You have {balance(p)}.{' '}
              {canBuy
                ? 'You’ll have ' + (balance(p) - cost) + ' left.'
                : 'Earn ' + (cost - balance(p)) + ' more through free study.'}
            </p>
          </div>
          <button className="primary full" disabled={!canBuy} onClick={buy}>
            Spend {cost} stones {reusable(item) ? 'and unlock' : 'and start'} <Sparkles />
          </button>
        </>
      ) : item === 'mock' || item === 'tutorial' ? (
        <>
          <p>Your session is ready. If you leave before finishing, you can restart it free.</p>
          <button className="primary full" onClick={() => start(item, 'ibiza')}>
            Start session
          </button>
        </>
      ) : item === 'deck' ? (
        <Deck />
      ) : item === 'tree' ? (
        <Tree />
      ) : (
        <>
          <p>{rows.length} independent answers</p>
          {skills.map((skill) => {
            const group = rows.filter((a) => a.skill === skill)
            const n = group.filter((a) => a.credit).length
            return (
              <p key={skill}>
                {skill} · {n}/{group.length}{' '}
                {group.length
                  ? '(' + Math.round((n / group.length) * 100) + '%)'
                  : '· More evidence needed'}
              </p>
            )
          })}
          <h3>Recent corrections</h3>
          {!rows.some((a) => !a.credit) && <p>No independent errors yet.</p>}
          {rows
            .filter((a) => !a.credit)
            .slice(-5)
            .reverse()
            .map((a) => (
              <p key={a.id}>
                {places[a.place].city} · You answered “{a.response}”. {course[a.place].rule}
              </p>
            ))}
        </>
      )}
    </div>
  )
}
