import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Backpack, BookOpen, ChevronDown, Globe2, BookUser, Settings, BookA } from 'lucide-react'
import '@fontsource-variable/lora'
import '@fontsource-variable/nunito-sans'
import './style.css'
import { explorer, balance, type Profile } from './engine'
import { makeSession, type Session, type Mode } from './questions'
import { World } from './World'
import { Activity } from './Activity'
import { Dialog, Gem, Sprite } from './ui'
import { Study, Satchel, Passport, type Product } from './Pages'
import { Destination, ProductPanel, ProfileEditor, Realms } from './Panels'
import type { Place } from './course/world'
import { Training } from './Training'
import './training.css'

const storageKey = 'la-ruta:pilot:v1'
type Library = { active: string; profiles: Profile[] }
function load(): Library {
  const saved = localStorage.getItem(storageKey)
  if (saved) {
    const data = JSON.parse(saved) as Library
    if (!data.profiles.some((p) => p.id === data.active)) throw Error('Missing profile')
    return data
  }
  const p = explorer()
  return { active: p.id, profiles: [p] }
}
const sections = {
  World: Globe2,
  Study: BookOpen,
  Vocabulary: BookA,
  Passport: BookUser,
  Satchel: Backpack,
}
type Page = keyof typeof sections
type Panel = 'profile' | 'guide' | 'realm' | 'city' | 'product' | 'start' | 'activity' | null
function readHash(): Page {
  return (
    (Object.keys(sections).find(
      (s) => s.toLowerCase() === location.hash.slice(1).split('/')[0],
    ) as Page) || 'World'
  )
}

function App() {
  const [loaded] = useState(() => {
    try {
      return load()
    } catch {
      return null
    }
  })
  const [unavailable, setUnavailable] = useState(loaded === null)
  const [data, setData] = useState<Library>(() => {
    if (loaded) return loaded
    const p = explorer()
    return { active: p.id, profiles: [p] }
  })
  const p = data.profiles.find((item) => item.id === data.active)!
  const [page, setPage] = useState<Page>(readHash)
  const [route, setRoute] = useState(location.hash)
  const [panel, setPanel] = useState<Panel>(null)
  const [city, setCity] = useState<Place>('london')
  const [product, setProduct] = useState<Product>('deck')
  const [session, setSession] = useState<Session | null>(null)
  const [run, setRun] = useState(0)
  function save(next: Profile) {
    const profiles = data.profiles.some((x) => x.id === next.id)
      ? data.profiles.map((x) => (x.id === next.id ? next : x))
      : [...data.profiles, next]
    const updated = { active: next.id, profiles }
    setData(updated)
    if (!unavailable) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated))
      } catch {
        setUnavailable(true)
      }
    }
  }
  const close = () => setPanel(null)
  const trials = () => setPanel('realm')
  const guide = () => setPanel('guide')
  const visit = (s: Place) => {
    setCity(s)
    setPanel('city')
  }
  function start(mode: Mode, city: Place = 'london', rank = 1) {
    const used = mode === 'trial' ? p.seen : p.attempts.map((a) => a.family)
    setSession(makeSession(mode, city, rank, used))
    setRun((n) => n + 1)
    setPanel(!p.ready && mode === 'lesson' ? 'start' : 'activity')
  }
  useEffect(() => {
    function navigate() {
      close()
      setPage(readHash())
      setRoute(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  return (
    <div className={p.reduced ? 'app reduced' : 'app'}>
      <header>
        <a className="brand" href="#world">
          <img src="/compass.svg" alt="" />
          La Ruta
        </a>
        <nav aria-label="Main">
          {(Object.keys(sections) as Page[]).map((name) => {
            const Icon = sections[name]
            return (
              <a
                key={name}
                href={'#' + name.toLowerCase()}
                aria-current={page === name ? 'page' : undefined}
              >
                <Icon />
                {name}
              </a>
            )
          })}
        </nav>
        <div className="account">
          <a
            className="stones"
            href="#satchel"
            aria-label={balance(p) + ' Spirit Stones, open satchel'}
            title="Spirit Stones"
          >
            <Gem />
            {balance(p)}
          </a>
          <button className="settings" onClick={() => setPanel('profile')} aria-label="Settings">
            <Settings />
          </button>
          <button className="avatar" onClick={() => setPanel('profile')} aria-label="Explorer profile">
            <Sprite index={p.avatar + 3} />
            <ChevronDown />
          </button>
        </div>
      </header>
      {unavailable && (
        <div role="alert" className="warning">
          Browser storage unavailable. Changes are temporary in this tab.
        </div>
      )}
      {page === 'World' && <World profile={p} visit={visit} openRealm={trials} guide={guide} />}
      {page === 'Study' && <Study profile={p} start={start} openRealm={trials} />}
      {page === 'Vocabulary' && (
        <Training key={route + p.id} route={route} profile={p} save={save} start={start} />
      )}
      {page === 'Passport' && <Passport profile={p} start={start} openRealm={trials} />}
      {page === 'Satchel' && (
        <Satchel
          profile={p}
          open={(key) => {
            setProduct(key)
            setPanel('product')
          }}
          guide={guide}
        />
      )}
      {panel && (
        <Dialog onClose={close} key={panel + run + p.id} wide={panel === 'activity'}>
          {panel === 'city' && <Destination p={p} s={city} start={start} trials={trials} />}
          {panel === 'realm' && <Realms p={p} start={start} />}
          {panel === 'product' && <ProductPanel p={p} save={save} start={start} item={product} />}
          {['profile', 'guide', 'start'].includes(panel) && (
            <ProfileEditor
              p={p}
              profiles={data.profiles}
              starting={panel === 'start'}
              guide={panel === 'guide'}
              trials={trials}
              save={(item) => {
                save(item)
                setPanel(panel === 'start' ? 'activity' : null)
              }}
              add={() => {
                save(explorer('Explorer ' + (data.profiles.length + 1)))
                setPanel('profile')
              }}
            />
          )}
          {panel === 'activity' && session && (
            <Activity
              profile={p}
              session={session}
              save={save}
              start={start}
              close={close}
              trials={trials}
            />
          )}
        </Dialog>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
