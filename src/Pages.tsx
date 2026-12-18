import { useState } from 'react'
import {
  Backpack,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Flag,
  GitFork,
  Headphones,
  MapPin,
  MessagesSquare,
  Search,
  ScrollText,
  Sparkles,
  Trophy,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { course } from './course/spanish'
import { places, realms, stops, themes, type Place } from './course/world'
import { best, balance, stats, nextReview, rankOf, owned, type Profile } from './engine'
import { skills, type Mode } from './questions'
import { Gem, Landscape, Sprite } from './ui'
import { TrainingLink } from './Training'

export type Start = (mode: Mode, s?: Place, rank?: number) => void
type Props = { profile: Profile; start: Start; openRealm: () => void }
const date = (n: number) =>
  new Date(n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const due = (p: Profile, s: Place) => (nextReview(p, s) ?? Infinity) <= Date.now()

export function Study({ profile, start, openRealm }: Props) {
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState(-1)
  const [detail, setDetail] = useState<Place | null>(null)
  const matches = stops.filter((s) => {
    const t = course[s]
    return (
      (theme < 0 || t.theme === theme) &&
      [places[s].city, places[s].venue, t.concept, t.title, ...t.lessons.map((l) => l.mission)]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
  })
  return (
    <main className="page">
      <div className="section-head">
        <div>
          <small>GCSE Spanish · Pilot</small>
          <h1>Study</h1>
          <p>One sample objective per topic. Every lesson and checkpoint is free.</p>
        </div>
        <button className="primary" onClick={openRealm}>
          <Trophy />
          Placement & trials
        </button>
      </div>
      <div className="filters">
        <label>
          <Search />
          <input
            placeholder="Find a topic, city or skill"
            type="search"
            aria-label="Search lessons"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select aria-label="Filter by theme" value={theme} onChange={(e) => setTheme(+e.target.value)}>
          <option value="-1">All themes</option>
          {themes.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
      </div>
      {!matches.length && <p>No matching lessons. Try another topic or theme.</p>}
      <div className="grid study-grid">
        {matches.map((s) => {
          const t = course[s]
          return (
            <article className="city-card" key={s}>
              <Landscape place={s} />
              <small>
                <MapPin size={14} />
                {places[s].city} · {places[s].venue}
              </small>
              <h2>{t.title}</h2>
              <p>{t.concept}</p>
              <TrainingLink city={s} profile={profile} />
              <div className="actions">
                <button className="primary" onClick={() => start('lesson', s)}>
                  <BookOpen />
                  Lesson
                </button>
                <button className="secondary" onClick={() => start('checkpoint', s)}>
                  <Flag />
                  Checkpoint
                </button>
              </div>
              {due(profile, s) && (
                <button className="link" onClick={() => start('review', s)}>
                  <Clock />
                  Review due
                </button>
              )}
              <button
                className="link"
                onClick={() => setDetail(detail === s ? null : s)}
                aria-expanded={detail === s}
              >
                More practice <ChevronDown />
              </button>
              {detail === s && (
                <div className="actions">
                  <button className="secondary" onClick={() => start('dictation', s)}>
                    <Headphones />
                    Dictation
                  </button>
                  <button className="secondary" onClick={() => start('dialogue', s)}>
                    <MessagesSquare />
                    Role-play
                  </button>
                </div>
              )}
            </article>
          )
        })}
      </div>
      <section className="panel row">
        <div>
          <h2>Across the world</h2>
          <p>Practise all nine sample topics in one sitting.</p>
        </div>
        <div className="actions">
          <button className="secondary" onClick={() => start('mixed')}>
            Mixed test
          </button>
          <button className="secondary" onClick={() => start('circuit')}>
            World circuit
          </button>
        </div>
      </section>
    </main>
  )
}

export function Passport({ profile: p, start, openRealm }: Props) {
  const recommended =
    stops.find((s) => due(p, s)) ??
    stops.find((s) => best(p, s) < 6) ??
    stops.find((s) => best(p, s) < 7) ??
    'london'
  const review = due(p, recommended)
  const rank = rankOf(p)
  const cleared = stops.filter((s) => best(p, s) >= 6)
  return (
    <main className="page">
      <div className="section-head">
        <div>
          <small>
            {p.name} · {realms[rank][0]}
          </small>
          <h1>Passport</h1>
          <p>
            {cleared.length} of 9 topic checkpoints passed ·{' '}
            {p.attempts.filter((a) => !a.support).length} independent answers
          </p>
        </div>
        <button className="secondary" onClick={openRealm}>
          <Trophy />
          Realm progress
        </button>
      </div>
      <div className="panel row">
        <div>
          <small>{review ? 'Review due' : 'Suggested next step'}</small>
          <h2>
            {places[recommended].city} · {course[recommended].concept}
          </h2>
        </div>
        <button className="primary" onClick={() => start(review ? 'review' : 'lesson', recommended)}>
          {review ? 'Start review' : 'Practise'} <ChevronRight />
        </button>
      </div>
      <h2>Skill evidence</h2>
      <p>
        Independent answers count towards mastery. Hints and transcripts count as supported practice.
      </p>
      {stops.map((s) => {
        const t = course[s],
          next = nextReview(p, s),
          score = best(p, s)
        return (
          <details key={s} className="evidence">
            <summary>
              <div className="row">
                <div>
                  <small>{places[s].city}</small>
                  <h3>{t.title}</h3>
                </div>
                <span className="pill">
                  {due(p, s)
                    ? 'Review due'
                    : score >= 6
                      ? 'Passed'
                      : p.attempts.some((a) => a.place === s)
                        ? 'In progress'
                        : 'Unseen'}
                </span>
                <ChevronDown />
              </div>
            </summary>
            <div className="inset">
              <p>
                <strong>{t.concept}</strong> ·{' '}
                {p.results.some((r) => r.mode === 'checkpoint' && r.place === s)
                  ? 'Best checkpoint ' + score + '/8'
                  : 'Checkpoint unverified'}
              </p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Skill</th>
                      <th>Status</th>
                      <th>Independent</th>
                      <th>Supported</th>
                      <th>Last success</th>
                    </tr>
                  </thead>
                  <tbody>
                    {skills.map((skill) => {
                      const row = stats(p, s, skill)
                      return (
                        <tr key={skill}>
                          <td>{skill}</td>
                          <td>{row.state}</td>
                          <td>
                            {row.correct} / {row.count}
                            {row.count < 5 && <em>More evidence needed</em>}
                          </td>
                          <td>{row.supported}</td>
                          <td>{row.last ? date(row.last) : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p>
                {next
                  ? 'Next review · ' +
                    new Date(next).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
                  : 'Complete a lesson or checkpoint to schedule a review.'}
              </p>
              <div className="actions">
                {due(p, s) && (
                  <button className="primary" onClick={() => start('review', s)}>
                    Start review
                  </button>
                )}
                <button className="secondary" onClick={() => start('lesson', s)}>
                  Practise
                </button>
                <button className="secondary" onClick={() => start('checkpoint', s)}>
                  Checkpoint
                </button>
              </div>
            </div>
          </details>
        )
      })}
      <p className="muted">
        Secure requires four correct in the last five independent responses across at least two families,
        a delayed pass and successful transfer to another context. Reviews never remove realm access.
      </p>
    </main>
  )
}

export const products = {
  deck: {
    name: 'Phrase deck',
    icon: BookOpen,
    cost: 4,
    description: 'Flip Spanish phrase cards, slow down the audio and record your version.',
  },
  tree: {
    name: 'Grammar tree',
    icon: GitFork,
    cost: 6,
    description: 'Explore gusta and gustan with interactive examples.',
  },
  report: {
    name: 'Detailed report',
    icon: ScrollText,
    cost: 8,
    description: 'Review independent accuracy by skill and see your recent corrections.',
  },
  mock: {
    name: 'Extra mock paper',
    icon: Backpack,
    cost: 10,
    description: 'A bonus 20-question form with worked feedback.',
  },
  tutorial: {
    name: 'Extended pet tutorial',
    icon: MessagesSquare,
    cost: 4,
    description: 'A guided dialogue about preferences at the beach.',
  },
} satisfies Record<string, { name: string; icon: LucideIcon; cost: number; description: string }>
export type Product = keyof typeof products
export const reusable = (key: Product) => ['deck', 'tree', 'report'].includes(key)
export const available = (p: Profile, key: Product) =>
  reusable(key)
    ? owned(p, key)
    : p.wallet.filter((event) => event.key.startsWith(key + '/')).length >
      p.results.filter((result) => result.mode === key).length
export function Satchel({
  profile: p,
  open,
  guide,
}: {
  profile: Profile
  open: (key: Product) => void
  guide: () => void
}) {
  return (
    <main className="page">
      <div className="section-head">
        <div>
          <small>Spirit Stones</small>
          <h1>Satchel</h1>
          <p>Earn stones through study. All core lessons, checks and retakes stay free.</p>
        </div>
        <div className="balance">
          <Gem /> {balance(p)} earned · 0 purchased
        </div>
      </div>
      <button className="panel row pet-row" onClick={guide}>
        {p.pet >= 0 ? <Sprite index={p.pet} size={80} /> : <Sparkles />}
        <div>
          <small>Spirit sanctuary</small>
          <h2>{p.pet >= 0 ? p.petName : 'Choose your companion'}</h2>
        </div>
        <ChevronRight />
      </button>
      <div className="grid">
        {(Object.keys(products) as Product[]).map((key) => {
          const { name, icon: Icon, cost, description } = products[key]
          const has = available(p, key)
          return (
            <article key={key} className="city-card product">
              <Icon />
              <h2>{name}</h2>
              <p>{description}</p>
              <button className={has ? 'primary' : 'secondary'} onClick={() => open(key)}>
                {has ? (
                  <>
                    <Check />
                    Open
                  </>
                ) : (
                  <>
                    <Gem />
                    {cost} stones · View
                  </>
                )}
              </button>
            </article>
          )
        })}
      </div>
      <section className="panel">
        <h2>
          <Wallet /> Stone history
        </h2>
        <p>
          Earn 2 for each distinct activity, up to 10 a day, 3 per due review and 5 for each topic’s
          first pass. Real-money purchases are off.
        </p>
        {p.wallet.length === 0 && <p>No transactions yet.</p>}
        {p.wallet
          .slice()
          .reverse()
          .map((t) => (
            <div key={t.key} className="ledger row">
              <span>
                {date(t.time)} · {t.label}
              </span>
              <strong>
                {t.amount > 0 ? '+' : ''}
                {t.amount}
              </strong>
            </div>
          ))}
      </section>
    </main>
  )
}
