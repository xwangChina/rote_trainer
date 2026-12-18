import { useState, useLayoutEffect, useRef, type CSSProperties } from 'react'
import {
  ChevronRight,
  Minus,
  Plus,
  LockKeyhole,
  Map as Atlas,
  List,
  Maximize,
  Check,
  Flag,
  Sparkles,
} from 'lucide-react'
import { places, stops, routes, realms, type Place } from './course/world'
import { course } from './course/spanish'
import { best, progress, rankOf, type Profile } from './engine'
import { Landscape, Sprite } from './ui'

type Props = { profile: Profile; visit: (s: Place) => void; openRealm: () => void; guide: () => void }

function MapCanvas({ profile, visit }: { profile: Profile; visit: Props['visit'] }) {
  const rank = rankOf(profile)
  const viewport = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const position = useRef({ x: 0.48, y: 0.5 })
  const pointer = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const moved = useRef(false)
  useLayoutEffect(() => {
    const box = viewport.current!
    function center() {
      box.scrollLeft = box.scrollWidth * position.current.x - box.clientWidth / 2
      box.scrollTop = box.scrollHeight * position.current.y - box.clientHeight / 2
    }
    const observer = new ResizeObserver(center)
    observer.observe(box)
    center()
    return () => observer.disconnect()
  }, [zoom])
  function scale(next: number) {
    const box = viewport.current!
    position.current =
      next === 1
        ? { x: 0.48, y: 0.5 }
        : {
            x: (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth,
            y: (box.scrollTop + box.clientHeight / 2) / box.scrollHeight,
          }
    setZoom(next)
  }
  return (
    <>
      <div
        className="viewport"
        ref={viewport}
        tabIndex={0}
        aria-label="World map. Pan to explore, or use List for all destinations."
        onPointerDown={(e) => {
          moved.current = false
          if (e.pointerType !== 'mouse') return
          const box = e.currentTarget
          pointer.current = { x: e.clientX, y: e.clientY, left: box.scrollLeft, top: box.scrollTop }
        }}
        onPointerMove={(e) => {
          const start = pointer.current
          if (!start || !e.buttons) return
          const dx = start.x - e.clientX,
            dy = start.y - e.clientY
          if (Math.abs(dx) + Math.abs(dy) > 5) {
            moved.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            e.currentTarget.scrollTo(start.left + dx, start.top + dy)
          }
        }}
        onPointerUp={() => {
          pointer.current = null
        }}
        onPointerCancel={() => {
          pointer.current = null
        }}
      >
        <div className="canvas" style={{ '--zoom': zoom } as CSSProperties}>
          <div className="shade" />
          {stops.map((s) => {
            const place = places[s]
            return place.rank > rank ? (
              <div key={s} className="fog" style={{ left: place.x + '%', top: place.artY + '%' }} />
            ) : null
          })}
          <svg className="routes" viewBox="0 0 1000 563" preserveAspectRatio="none" aria-hidden>
            {routes.map(([a, b, d]) => {
              const level = Math.max(places[a].rank, places[b].rank)
              if (
                ((a === 'london' && b === 'singapore') ||
                  (a === 'ibiza' && b === 'la') ||
                  (a === 'ny' && b === 'tokyo') ||
                  (a === 'mexico' && b === 'paris')) &&
                level > rank
              )
                return null
              return <path key={a + b} d={d} className={level <= rank ? 'active-route' : ''} />
            })}
          </svg>
          {stops.map((s) => {
            const { x, y, rank: need, city } = places[s]
            const locked = rank < need
            const cleared = best(profile, s) >= 6
            return (
              <button
                key={s}
                aria-label={city + (locked ? ', locked' : ', explore')}
                className={'destination ' + (locked ? 'locked' : 'available')}
                style={{ left: x + '%', top: y + '%' }}
                onClick={(e) => {
                  if (e.detail === 0 || !moved.current) visit(s)
                }}
              >
                {!locked && (
                  <span className="pin">
                    <span>{cleared ? <Check /> : <Flag fill="currentColor" />}</span>
                  </span>
                )}
                <span className="place-label">
                  {locked && <LockKeyhole />}
                  {city}
                  {!locked && <ChevronRight />}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="map-tools">
        <div className="zoom">
          <button aria-label="Zoom in" disabled={zoom >= 2} onClick={() => scale(zoom + 0.25)}>
            <Plus />
          </button>
          <button aria-label="Zoom out" disabled={zoom <= 0.75} onClick={() => scale(zoom - 0.25)}>
            <Minus />
          </button>
        </div>
        <button
          aria-label="Recenter map"
          onClick={() => {
            scale(1)
            const el = viewport.current!
            el.scrollTo(
              el.scrollWidth * 0.48 - el.clientWidth / 2,
              (el.scrollHeight - el.clientHeight) / 2,
            )
          }}
        >
          <Maximize />
        </button>
      </div>
    </>
  )
}

export function World({ profile, visit, openRealm, guide }: Props) {
  const [list, setList] = useState(false)
  const rank = rankOf(profile)
  const { passed, strong, checks } = progress(profile)
  const n = [passed.length, passed.length, strong.length, strong.length, checks, 9][rank]
  const target = [1, 2, 4, 6, 9, 9][rank]
  return (
    <main className={'world ' + (list ? 'world-list' : '')}>
      {!list && <MapCanvas profile={profile} visit={visit} />}
      <div className="hud">
        <button
          className="realm"
          onClick={openRealm}
          aria-label={'Realm ' + realms[rank][0] + '. See progression and placement trials'}
        >
          <span className="crest">
            <svg width="66" height="66" viewBox="0 0 70 70" fill="none" aria-hidden>
              <defs>
                <linearGradient id="stone" x1="0" x2="0.5" y2="1">
                  <stop stopColor="#239f96" />
                  <stop offset="1" stopColor="#0d3644" />
                </linearGradient>
              </defs>
              <path
                d="M35 2 43 10 57 13 59 26 66 35 59 44 57 57 44 60 35 68 26 60 13 57 11 44 4 35 11 26 13 13 27 10Z"
                fill="#946238"
                stroke="#ffd484"
                strokeWidth="2"
              />
              <path
                d="M35 6 55 15 62 35 55 55 35 64 15 55 8 35 15 15Z"
                fill="url(#stone)"
                stroke="#ffe0a0"
                strokeWidth="1.5"
              />
              <g stroke="#ffda88" strokeWidth="1.65" strokeLinejoin="round">
                <path d="M35 51Q18 49 17 34Q30 35 35 51Q40 35 53 34Q52 49 35 51Z" fill="#208b83" />
                <path d="M35 49Q20 42 23 25Q34 29 35 49Q36 29 47 25Q50 42 35 49Z" fill="#42be9c" />
                <path d="M35 48Q24 35 35 19Q46 35 35 48Z" fill="#fae39b" />
              </g>
              <path d="M35 28 38 36 35 43 32 36Z" fill="#cd973f" />
            </svg>
          </span>
          <span className="realm-info">
            <small>Realm {['I', 'II', 'III', 'IV', 'V', 'VI'][rank]}</small>
            <b>{realms[rank][0]}</b>
            <span className="progress">
              <i style={{ width: 100 * Math.min(1, n / target) + '%' }} />
            </span>
          </span>
          <ChevronRight size={18} />
        </button>
        <div className="toggle" aria-label="Display mode">
          <button aria-pressed={!list} onClick={() => setList(false)}>
            <Atlas />
            Map
          </button>
          <button aria-pressed={list} onClick={() => setList(true)}>
            <List />
            List
          </button>
        </div>
      </div>
      {list ? (
        <section className="page">
          <div className="section-head">
            <div>
              <small>Adventure routes</small>
              <h1>Destinations</h1>
            </div>
            <b>
              {stops.filter((s) => places[s].rank <= rank).length} / {stops.length} unlocked
            </b>
          </div>
          <div className="grid">
            {stops.map((s) => {
              const locked = places[s].rank > rank
              return (
                <button className="city-card" key={s} onClick={() => visit(s)}>
                  <Landscape place={s} />
                  <div className="row">
                    <div>
                      <small>{course[s].title}</small>
                      <h2>{places[s].city}</h2>
                    </div>
                    {locked ? <LockKeyhole /> : <ChevronRight />}
                  </div>
                  <p>
                    {locked
                      ? realms[places[s].rank][0] + ' · Study for free'
                      : course[s].lessons[0].mission}
                  </p>
                </button>
              )
            })}
          </div>
        </section>
      ) : (
        <button
          className="companion"
          onClick={guide}
          aria-label="Open your travel guide and companion settings"
        >
          {profile.pet >= 0 && <Sprite className="mascot" index={profile.pet} />}
          <span className="speech">
            <b>
              {profile.pet >= 0 ? profile.petName : 'Travel guide'}
              <Sparkles size={14} />
            </b>
            <span>
              {rank === 0 ? (
                <>
                  ¡Hola! Choose <strong>London</strong> or <strong>Ibiza</strong> to start your journey.
                </>
              ) : rank === 5 ? (
                'The world circuit is open. Ready to explore?'
              ) : (
                'New routes are open! Pick an island for your next lesson.'
              )}
            </span>
            <ChevronRight className="speech-next" size={18} />
          </span>
        </button>
      )}
    </main>
  )
}
