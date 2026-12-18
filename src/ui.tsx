import { useState, useRef, useEffect, type ReactNode, type CSSProperties } from 'react'
import { Volume2, X, Pause, Snail, Mic, Square } from 'lucide-react'
import { speechClip } from './audio'
import { places, type Place } from './course/world'

export function Sprite({
  index,
  size,
  className = '',
}: {
  index: number
  size?: number
  className?: string
}) {
  return (
    <i
      aria-hidden
      className={'sprite ' + className}
      style={{ width: size, backgroundPosition: (index % 3) * 50 + '% ' + (index > 2 ? 100 : 0) + '%' }}
    />
  )
}
export function Gem() {
  return (
    <svg className="gem" aria-hidden width="27" height="28" viewBox="0 0 28 30" fill="none">
      <path d="M14 1 24 7 26 18 14 29 2 18 4 7Z" fill="#199896" stroke="#fece75" strokeWidth="1.7" />
      <path d="M14 2 9 10 4 8ZM9 10 19 10 14 27Z" fill="#73ffdb" />
      <path d="M14 2 23 8 19 10 9 10Z" fill="#b9fff0" />
      <path d="M4 8 9 10 14 27 3 18Z" fill="#34d3ba" />
      <path d="M14 27 19 10 24 17Z" fill="#077880" />
    </svg>
  )
}
export function Landscape({ place }: { place: Place }) {
  const { x, artY } = places[place]
  return <div className="landscape" style={{ '--x': x + '%', '--y': artY + '%' } as CSSProperties} />
}
export function Dialog({
  children,
  onClose,
  wide = false,
}: {
  children: ReactNode
  onClose: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => {
      dialog.close()
      stopAudio()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label="La Ruta"
      className={wide ? 'wide' : ''}
      onCancel={(e) => {
        e.preventDefault()
        if (!wide) onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !ref.current?.querySelector('.activity')) onClose()
      }}
    >
      <div className="dialog-inside">
        {!wide && (
          <button aria-label="Close" className="icon close" onClick={onClose}>
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </dialog>
  )
}

let player: HTMLAudioElement | null = null
let currentUrl = ''
let playToken = 0
let clearPlaying: undefined | (() => void)
export function stopAudio() {
  playToken++
  player?.pause()
  player = null
  window.speechSynthesis?.cancel()
  if (currentUrl) URL.revokeObjectURL(currentUrl)
  currentUrl = ''
  clearPlaying?.()
  clearPlaying = undefined
}
export function Speak({ text, slow = false, label }: { text: string; slow?: boolean; label?: string }) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const reset = useRef(() => setPlaying(false)).current
  useEffect(
    () => () => {
      if (clearPlaying === reset) stopAudio()
    },
    [text, reset],
  )
  async function play() {
    stopAudio()
    if (playing) return
    const token = playToken
    clearPlaying = reset
    setPlaying(true)
    setFailed(false)
    function done() {
      if (token === playToken) stopAudio()
    }
    function error() {
      if (token === playToken) {
        setFailed(true)
        done()
      }
    }
    let triedFallback = false
    function fallback() {
      // Some browsers report a failed play through both onerror and the
      // play() promise. Never start a second voice for the same click.
      if (triedFallback || token !== playToken) return
      triedFallback = true
      const voice = window.speechSynthesis
        ?.getVoices()
        .find((v) => v.lang.startsWith('es') && v.localService)
      if (!voice) return error()
      const speech = new SpeechSynthesisUtterance(text)
      speech.lang = voice.lang
      speech.voice = voice
      speech.rate = slow ? 0.68 : 0.91
      speech.onend = done
      speech.onerror = error
      window.speechSynthesis.speak(speech)
    }
    try {
      const clip = await speechClip(text, slow)
      if (token !== playToken) return
      currentUrl = URL.createObjectURL(clip)
      player = new Audio(currentUrl)
      player.onended = done
      player.onerror = fallback
      await player.play()
    } catch {
      fallback()
    }
  }
  return (
    <button type="button" className="sound" onClick={play}>
      {playing ? <Pause /> : slow ? <Snail /> : <Volume2 />}
      {failed ? 'Audio unavailable' : playing ? 'Stop' : (label ?? (slow ? 'Slow' : 'Listen'))}
    </button>
  )
}
export function Recorder() {
  const [url, setUrl] = useState('')
  const [recording, setRecording] = useState(false)
  const [error, setError] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
      recorder.current?.stream.getTracks().forEach((t) => t.stop())
    }
  }, [])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  async function toggle() {
    if (recording) {
      recorder.current?.stop()
      return
    }
    let stream: MediaStream | undefined
    try {
      setError(false)
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!active.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const r = new MediaRecorder(stream)
      recorder.current = r
      r.ondataavailable = (e) => {
        if (active.current) setUrl(URL.createObjectURL(e.data))
      }
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop())
        setRecording(false)
      }
      r.start()
      setRecording(true)
      setTimeout(() => {
        if (r.state === 'recording') r.stop()
      }, 30000)
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      setError(true)
    }
  }
  return (
    <div className="record">
      <button type="button" className="secondary" onClick={toggle}>
        {recording ? (
          <>
            <Square />
            Stop recording
          </>
        ) : (
          <>
            <Mic />
            Record yourself
          </>
        )}
      </button>
      {url && !recording && <audio controls src={url} />}
      <small>
        {error
          ? 'Microphone unavailable. Practise aloud instead.'
          : 'Up to 30 seconds. Only on this device until you close this activity. Unscored.'}
      </small>
    </div>
  )
}
