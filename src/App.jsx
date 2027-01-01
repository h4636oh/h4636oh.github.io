import { Suspense, lazy, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal, flushSync } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Download,
  FolderGit2,
  House,
  Mail,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { Mark } from './Mark.jsx'
import {
  about,
  achievementDetails,
  achievements,
  career,
  email,
  facts,
  home as homeCopy,
  pages,
  projectDetails,
  projectOrder,
  projectSentences,
  site,
  socials,
  span,
  spotifyProfile,
} from './content/site'
import { Brand } from './icons'
import { canRender3d, isSlowNet, sceneCap } from './net'
import { ORDER, hrefFor, parsePath, sameRoute, sectionOf } from './route'
import { applySeo } from './seo'
import DeskSketch from './DeskSketch.jsx'

const NAV = [
  ['home', 'Home', House],
  ['about', 'About Me', User],
  ['career', 'Career', Briefcase],
  ['projects', 'Projects', FolderGit2],
  ['achievements', 'Achievements', Trophy],
  ['contact', 'Contact Me', Mail],
]

const EXIT_MS = 260

const Desk = lazy(() => import('./desk/Desk.jsx'))

/**
 * The 3D desk mounts only once the loading sketch has finished drawing: building it blocks the main
 * thread in a few long chunks, and the sketch's strokes would stutter through them. Assets are fetched
 * (not parsed) meanwhile so the wait costs little. After the first visit it mounts straight away.
 */
const SKETCH_MS = 2200
const DESK_ASSETS = [
  '/models/stationery.glb',
  '/models/sky-day.webp',
  '/models/sky-night.webp',
  ...['f1-redbull', 'f1-ferrari', 'f1-mclaren', 'moto-portimao', 'moto-desmosedici', 'moto-jerez'].map((n) => `/models/posters/${n}.webp`),
]

/**
 * The 3D desk is mounted once, at the app level, and kept for the whole visit: building it takes a few
 * seconds, so leaving Home only detaches its DOM node (and pauses rendering) instead of throwing it away.
 * Home reads and drives it through this small store.
 */
const desk = {
  state: { mount: false, ready: false, active: false, focused: false },
  listeners: new Set(),
  host: null,
}
function setDesk(patch) {
  desk.state = { ...desk.state, ...patch }
  desk.listeners.forEach((fn) => fn())
}
function subscribeDesk(fn) {
  desk.listeners.add(fn)
  return () => desk.listeners.delete(fn)
}
const useDesk = () => useSyncExternalStore(subscribeDesk, () => desk.state)
const onDeskReady = () => setDesk({ ready: true })
const onDeskFocus = (focused) => setDesk({ focused })

function DeskKeeper({ dark, navigate, toggleTheme }) {
  const { mount, active } = useDesk()
  const [host] = useState(() => {
    const el = document.createElement('div')
    el.className = 'desk-host'
    return el
  })
  desk.host = host
  if (!mount) return null
  const lite = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 860
  return createPortal(
    <Suspense fallback={null}>
      <Desk
        active={active}
        dark={dark}
        lite={lite}
        navigate={navigate}
        toggleTheme={toggleTheme}
        onReady={onDeskReady}
        onFocus={onDeskFocus}
      />
    </Suspense>,
    host,
  )
}

const SCENE_STEPS = [64, 640, 1280, 1920, 2880]

function SceneImg({ kind, className, active = true }) {
  const [step, setStep] = useState(0)
  const cap = sceneCap()
  const src = `/desk-${kind}-${SCENE_STEPS[Math.min(step, cap)]}.webp`

  useEffect(() => {
    if (!active || step >= cap) return
    let alive = true
    const next = new Image()
    next.src = `/desk-${kind}-${SCENE_STEPS[step + 1]}.webp`
    next.onload = () => {
      if (alive) setStep((n) => n + 1)
    }
    return () => {
      alive = false
      next.onload = null
    }
  }, [kind, step, cap, active])

  return (
    <img
      className={`${className}${step === 0 ? ' is-soft' : ''}`}
      src={src}
      alt=""
      decoding="async"
      fetchPriority={kind === 'day' && active ? 'high' : 'low'}
      loading={kind === 'day' ? 'eager' : 'lazy'}
    />
  )
}

function reduceMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function directionFor(from, to) {
  const delta = ORDER.indexOf(sectionOf(to)) - ORDER.indexOf(sectionOf(from))
  if (delta) return Math.sign(delta)
  return -1
}

export default function App() {
  const [shown, setShown] = useState(() => parsePath())
  const [phase, setPhase] = useState('enter')
  const [dir, setDir] = useState(1)
  const [sheet, setSheet] = useState(false)
  const timer = useRef(0)
  const heading = useRef(null)
  const shownRef = useRef(shown)
  const navRef = useRef(null)
  const pillRef = useRef(null)
  const mainRef = useRef(null)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  function toggleTheme(origin) {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
      document.querySelector('meta[name="theme-color"]')?.setAttribute(
        'content',
        next === 'dark' ? site.themeColor.dark : site.themeColor.light,
      )
      localStorage.setItem('theme', next)
      setTheme(next)
    }
    if (!document.startViewTransition || reduceMotion()) return apply()
    const box = origin.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const transition = document.startViewTransition(() => flushSync(apply))
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  function go(next, push) {
    const from = shownRef.current
    if (sameRoute(from, next)) return
    const commit = () => {
      push?.()
      shownRef.current = next
      setShown(next)
      setPhase('enter')
      if (mainRef.current) mainRef.current.scrollTop = 0
    }
    window.clearTimeout(timer.current)
    setDir(directionFor(from, next))
    if (reduceMotion()) return commit()
    setPhase('exit')
    timer.current = window.setTimeout(commit, EXIT_MS)
  }

  function navigate(href, { replace = false, motion = true } = {}) {
    setSheet(false)
    const next = parsePath(new URL(href, window.location.origin).pathname)
    if (sameRoute(shownRef.current, next)) return
    const push = () => window.history[replace ? 'replaceState' : 'pushState']({}, '', href)
    if (!motion) {
      push()
      shownRef.current = next
      setShown(next)
      return
    }
    go(next, push)
  }

  useEffect(() => {
    const onPop = () => go(parsePath())
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    applySeo(shown)
    if (phase === 'enter' && shown.page !== 'home') heading.current?.focus({ preventScroll: true })
  }, [shown, phase])

  useEffect(() => {
    if (!sheet) return
    const onKey = (event) => event.key === 'Escape' && setSheet(false)
    const onResize = () => window.innerWidth > 1100 && setSheet(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [sheet])

  const section = sectionOf(shown)

  useLayoutEffect(() => {
    function place() {
      const pill = pillRef.current
      const active = navRef.current?.querySelector(`[data-id="${section}"]`)
      if (!pill) return
      if (!active || window.innerWidth <= 1100) {
        pill.style.opacity = '0'
        return
      }
      pill.style.opacity = '1'
      pill.style.width = `${active.offsetWidth}px`
      pill.style.transform = `translateX(${active.offsetLeft}px)`
    }
    place()
    document.fonts?.ready.then(place)
    const observer = new ResizeObserver(place)
    if (navRef.current) observer.observe(navRef.current)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [section])

  const link = (href) => (event) => clickLink(event, () => navigate(href))

  return (
    <div className="shell">
      <header className={`nav${shown.page === 'home' ? ' is-home' : ''}`}>
        <Mark className="nav-mark brand-mark" />
        <button
          type="button"
          className="menu"
          aria-expanded={sheet}
          aria-controls="site-nav"
          aria-label={sheet ? 'Close menu' : 'Open menu'}
          onClick={() => setSheet((open) => !open)}
        >
          {/* On narrow screens the logo is the menu button; it turns a quarter clockwise while the menu is open. */}
          <Mark className="nav-mark menu-mark" />
        </button>
        <span className="nav-current">
          {sheet ? 'Menu' : shown.page === 'home' ? 'Home' : pages[shown.page]?.title || 'Menu'}
        </span>
        <div className="nav-tools">
          <LightSwitch dark={theme === 'dark'} onToggle={toggleTheme} />
        </div>
        <nav id="site-nav" ref={navRef} className={sheet ? 'links is-open' : 'links'} aria-label="Pages">
          <span ref={pillRef} className="pill" aria-hidden="true" />
          {NAV.map(([id, label, Icon]) => (
            <a
              key={id}
              data-id={id}
              href={id === 'home' ? '/' : `/${id}`}
              aria-current={section === id ? 'page' : undefined}
              onClick={link(id === 'home' ? '/' : `/${id}`)}
            >
              <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
      </header>

      {/* Backdrop shapes live outside <main> so its page transition (transform/filter) can't clip them; they morph per page. */}
      <div className="m3-deco" data-page={shown.page} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <main
        ref={mainRef}
        inert={sheet}
        className={`stage${shown.page === 'home' ? ' is-home' : ''} is-${phase}${sheet ? ' is-held' : ''}`}
        style={{ '--dir': dir }}
      >
        <Page shown={shown} navigate={navigate} toggleTheme={toggleTheme} headingRef={heading} link={link} />
      </main>

      <DeskKeeper dark={theme === 'dark'} navigate={navigate} toggleTheme={toggleTheme} />
      <Cursor />
    </div>
  )
}

const CURSOR_STATES = [
  ['grab', '.switch'],
  ['pointer', '.desk.is-hot'],
  ['pointer', '.resume a[target="_blank"]'],
  ['external', 'a[target="_blank"]'],
  ['pointer', 'a, button, [role="button"]'],
  ['text', 'p, h1, h2, h3, li, input, textarea, .textLayer span'],
]

function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const trailRef = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const root = document.documentElement
    const dot = dotRef.current
    const ring = ringRef.current
    const canvas = trailRef.current
    const ctx = canvas.getContext('2d')
    const at = { x: -100, y: -100 }
    const lag = { x: -100, y: -100 }
    const points = []
    let frame = 0
    root.classList.add('has-cursor')

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()

    function marker() {
      return getComputedStyle(root).getPropertyValue('--ink').trim() || '#262223'
    }

    function loop(now) {
      const ease = reduceMotion() ? 1 : 0.2
      lag.x += (at.x - lag.x) * ease
      lag.y += (at.y - lag.y) * ease
      ring.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (!reduceMotion()) {
        while (points.length && now - points[0].t > 320) points.shift()
        if (points.length > 1) {
          ctx.globalAlpha = 0.22
          ctx.strokeStyle = marker()
          ctx.lineWidth = 2.5
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.beginPath()
          ctx.moveTo(points[0].x, points[0].y)
          for (let i = 1; i < points.length - 1; i++) {
            const midX = (points[i].x + points[i + 1].x) / 2
            const midY = (points[i].y + points[i + 1].y) / 2
            ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY)
          }
          const last = points[points.length - 1]
          ctx.lineTo(last.x, last.y)
          ctx.stroke()
        }
      }

      const moving = Math.abs(at.x - lag.x) + Math.abs(at.y - lag.y) > 0.1 || points.length > 1
      frame = moving ? requestAnimationFrame(loop) : 0
    }

    function onMove(event) {
      if (event.pointerType !== 'mouse') return
      at.x = event.clientX
      at.y = event.clientY
      dot.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`
      const state = CURSOR_STATES.find(([, selector]) => event.target.closest?.(selector))?.[0] ?? 'default'
      ring.dataset.state = state
      dot.dataset.state = state
      ring.classList.add('is-on')
      dot.classList.add('is-on')

      if (!reduceMotion()) {
        const prev = points[points.length - 1]
        if (!prev || Math.hypot(at.x - prev.x, at.y - prev.y) > 1.5) {
          points.push({ x: at.x, y: at.y, t: performance.now() })
          if (points.length > 64) points.shift()
        }
      }

      if (!frame) frame = requestAnimationFrame(loop)
    }
    const onDown = () => ring.classList.add('is-down')
    const onUp = () => ring.classList.remove('is-down')
    function onLeave() {
      ring.classList.remove('is-on')
      dot.classList.remove('is-on')
      points.length = 0
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('resize', size)
    document.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      root.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('resize', size)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <>
      <canvas ref={trailRef} className="cursor-trail" aria-hidden="true" />
      <span ref={ringRef} className="cursor-ring" aria-hidden="true">
        <ArrowUpRight size={16} strokeWidth={2} />
      </span>
      <span ref={dotRef} className="cursor-dot" aria-hidden="true">
        {/* A sharp ink arrow; its tip (2, 2) is the hotspot. */}
        <svg width="22" height="26" viewBox="0 0 22 26">
          <path d="M2 2 L2 20.5 L7 15.6 L10.6 23.6 L14 22.1 L10.5 14.3 L17.4 14.3 Z" />
        </svg>
      </span>
    </>
  )
}

// The rocker angle runs from -1 (down, off) to 1 (up, on) and bounces off the end stops.
function LightSwitch({ dark, onToggle }) {
  const ref = useRef(null)
  const sim = useRef({ a: dark ? -1 : 1, v: 0, target: dark ? -1 : 1, drag: null, raf: 0, last: 0 })
  const toggleRef = useRef(onToggle)

  useEffect(() => {
    toggleRef.current = onToggle
  })

  function draw() {
    ref.current.style.setProperty('--a', sim.current.a.toFixed(3))
  }

  function clack(speed) {
    if (speed < 1.5) return
    const kick = Math.min(speed / 6, 1.6) * sim.current.target
    ref.current.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${-kick}px)` }, { transform: 'translateY(0)' }],
      { duration: 160, easing: 'ease-out' },
    )
  }

  function frame(now) {
    const s = sim.current
    const dt = Math.min((now - s.last) / 1000, 1 / 30)
    s.last = now
    if (!s.drag) {
      s.v += (-420 * (s.a - s.target) - 7 * s.v) * dt
      s.a += s.v * dt
      if (Math.abs(s.a) > 1) {
        clack(Math.abs(s.v))
        s.a = Math.sign(s.a)
        s.v *= -0.32
      }
    }
    draw()
    if (!s.drag && Math.abs(s.a - s.target) < 0.002 && Math.abs(s.v) < 0.05) {
      Object.assign(s, { a: s.target, v: 0, raf: 0 })
      draw()
      return
    }
    s.raf = requestAnimationFrame(frame)
  }

  function run() {
    const s = sim.current
    if (s.raf) return
    s.last = performance.now()
    s.raf = requestAnimationFrame(frame)
  }

  function flip() {
    const s = sim.current
    s.target = -s.target
    s.drag = null
    if (reduceMotion()) {
      s.a = s.target
      draw()
    } else {
      s.v += s.target * 6
      run()
    }
    toggleRef.current(ref.current)
  }

  useEffect(() => {
    const s = sim.current
    const want = dark ? -1 : 1
    if (s.target === want) return
    s.target = want
    s.drag = null
    if (reduceMotion()) {
      s.a = want
      draw()
    } else {
      s.v += want * 6
      run()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark])

  useEffect(() => {
    const s = sim.current
    draw()
    return () => {
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [])

  function onPointerDown(event) {
    if (event.button !== 0 || reduceMotion()) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const s = sim.current
    s.drag = { py: event.clientY, a: s.a, moved: 0 }
    s.v = 0
    run()
  }

  function onPointerMove(event) {
    const s = sim.current
    const d = s.drag
    if (!d) return
    const dy = event.clientY - d.py
    d.moved = Math.max(d.moved, Math.abs(dy))
    s.a = Math.max(-1, Math.min(1, d.a - dy / 12))
    if (Math.sign(s.a) === -s.target && Math.abs(s.a) > 0.08) flip()
  }

  function onPointerUp() {
    const s = sim.current
    const d = s.drag
    if (!d) return
    s.drag = null
    if (d.moved < 4) flip()
    else run()
  }

  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      className="switch"
      aria-checked={!dark}
      aria-label="Lights"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={(event) => {
        if (event.detail === 0) flip()
      }}
    >
      <span className="switch-rocker" aria-hidden="true">
        <i className="switch-i" />
        <i className="switch-o" />
      </span>
    </button>
  )
}

function clickLink(event, run) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  run()
}

function Page({ shown, navigate, toggleTheme, headingRef, link }) {
  const props = { headingRef, link }
  switch (shown.page) {
    case 'home':
      return <Home link={link} navigate={navigate} toggleTheme={toggleTheme} />
    case 'about':
      return <About {...props} />
    case 'career':
      return <Career {...props} />
    case 'projects':
      return <Projects {...props} id={shown.id} onSlide={(href) => navigate(href, { replace: true, motion: false })} />
    case 'achievements':
      return <Achievements {...props} />
    case 'contact':
      return <Contact {...props} />
    default:
      return <Missing {...props} />
  }
}

function Title({ headingRef, children }) {
  return (
    <h1 ref={headingRef} tabIndex={-1}>
      {children}
    </h1>
  )
}

// shortcut: playlists come through jina.ai reader (CORS), swap if Spotify blocks it
async function fetchSpotifyPlaylists(profileUrl) {
  const key = `spotify-pls:${profileUrl}`
  try {
    const hit = sessionStorage.getItem(key)
    if (hit) return JSON.parse(hit)
  } catch { /* ignore */ }

  const res = await fetch(`https://r.jina.ai/${profileUrl}`)
  if (!res.ok) throw new Error('spotify profile fetch failed')
  const text = await res.text()
  const seen = new Set()
  const list = []
  const re =
    /!\[[^\]]*\]\((https:\/\/[^)]+)\)\s*\n+\[([^\]]+)\]\((https:\/\/open\.spotify\.com\/playlist\/[A-Za-z0-9]+)\)/g
  for (const match of text.matchAll(re)) {
    const url = match[3]
    if (seen.has(url)) continue
    seen.add(url)
    list.push({ cover: match[1], title: match[2].trim(), url })
  }
  if (!list.length) throw new Error('no playlists parsed')
  try {
    sessionStorage.setItem(key, JSON.stringify(list))
  } catch { /* ignore */ }
  return list
}

function pickPlaylist(list, avoid) {
  if (list.length === 1) return list[0]
  let next = list[Math.floor(Math.random() * list.length)]
  while (avoid && next.url === avoid.url) next = list[Math.floor(Math.random() * list.length)]
  return next
}

function Home({ link, navigate, toggleTheme }) {
  const name = [site.givenName, site.familyName]
  let letter = 0
  const [playlist, setPlaylist] = useState(null)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const [use3d] = useState(canRender3d)
  const { mount: mount3d, ready, focused } = useDesk()
  // The intro (sketch, then "pull up a chair.") plays only until the desk has loaded once this visit;
  // coming back to Home from another page shows the kept desk straight away.
  const [warm] = useState(() => desk.state.ready)
  const slot = useRef(null)

  useEffect(() => {
    if (!use3d || mount3d) return
    DESK_ASSETS.forEach((url) => fetch(url).catch(() => {}))
    const id = window.setTimeout(() => setDesk({ mount: true }), SKETCH_MS)
    return () => window.clearTimeout(id)
  }, [use3d, mount3d])

  // Lend the kept desk to this page while it's open.
  useLayoutEffect(() => {
    if (!use3d) return
    slot.current.appendChild(desk.host)
    setDesk({ active: true })
    return () => {
      desk.host.remove()
      setDesk({ active: false, focused: false })
    }
  }, [use3d])

  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme || 'light')
    const obs = new MutationObserver(sync)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (isSlowNet()) return
    let alive = true
    let timer = 0
    let pool = []

    fetchSpotifyPlaylists(spotifyProfile)
      .then((list) => {
        if (!alive || !list.length) return
        pool = list
        setPlaylist(pickPlaylist(list))
        timer = window.setInterval(() => {
          setPlaylist((current) => pickPlaylist(pool, current))
        }, 14000)
      })
      .catch(() => {})

    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [])

  return (
    <div className={`home${focused ? ' is-focused' : ''}`}>
      <div className={`scene${use3d ? ' is-3d' : ''}${ready ? ' is-ready' : ''}${warm ? ' is-warm' : ''}`}>
        {use3d ? (
          !warm && <DeskSketch />
        ) : (
          // No 3D here (reduced motion, slow network or no WebGL2): the painted desk is the scene itself.
          <div className="scene-poster" aria-hidden="true">
            <SceneImg kind="day" className="scene-day" active={theme !== 'dark'} />
            <SceneImg kind="night" className="scene-night" active={theme === 'dark'} />
          </div>
        )}
        {use3d && <div ref={slot} className="desk-slot" />}
      </div>
      <section className="hero">
        <p className="hero-tag rise" style={{ '--d': 0 }}>
          {homeCopy.tag}
        </p>
        <h1 className="hero-name" aria-label={name.join(' ')}>
          {name.map((word) => (
            <span className="word" key={word} aria-hidden="true">
              {[...word].map((char) => (
                <span className="char" key={letter} style={{ '--i': letter++ }}>
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero-line rise" style={{ '--d': 5 }}>
          {homeCopy.line}
        </p>
        <p className="hero-sub rise" style={{ '--d': 6 }}>
          {homeCopy.sub}
        </p>
        <div className="cta rise" style={{ '--d': 7 }}>
          <a className="button primary" href="/projects" onClick={link('/projects')}>
            {homeCopy.ctaPrimary}
            <ArrowRight size={18} aria-hidden="true" />
          </a>
          <a className="button ghost" href="/contact" onClick={link('/contact')}>
            <Mail size={18} aria-hidden="true" />
            {homeCopy.ctaSecondary}
          </a>
        </div>
      </section>
      {playlist && (
        <a
          className="spotify-art rise"
          style={{ '--d': 8 }}
          href={playlist.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Listen to ${playlist.title} on Spotify`}
        >
          <img key={playlist.url} src={playlist.cover} alt="" width={640} height={640} decoding="async" />
          <span className="spotify-art-meta">
            <Brand id="spotify" size={16} />
            <span className="spotify-art-title">{playlist.title}</span>
          </span>
        </a>
      )}
    </div>
  )
}

// Eight semesters, the first starting in August of the start year. Past the end it reads as done.
function semesterOf(school, now = new Date()) {
  const from = new Date(Number(school.start), 7, 1)
  const to = new Date(Number(school.end), 5, 1)
  const done = Math.min(1, Math.max(0, (now - from) / (to - from)))
  const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth()
  return { done, semester: Math.min(8, Math.max(1, Math.floor(months / 6) + 1)), finished: now >= to }
}

function About({ headingRef }) {
  const school = facts.school
  const { done, semester, finished } = semesterOf(school)
  return (
    <article className="page">
      <div className="about-grid">
        <div className="about-copy">
          <Title headingRef={headingRef}>Let me introduce myself.</Title>
          <p className="prose pull">
            <span className="mark">{about}</span>
          </p>
          <section className="id-card rise" style={{ '--d': 1 }} aria-labelledby="studies">
            <span className="id-clip" aria-hidden="true" />
            <div className="id-head">
              <h3 id="studies">Student ID</h3>
              <span className="id-batch">Batch of {school.end}</span>
            </div>
            <div className="id-body">
              <span className="id-photo" aria-hidden="true">
                <Mark className="id-mark" />
              </span>
              <div className="id-lines">
                <p className="id-school">{school.title}</p>
                <p className="id-course">{school.place}</p>
                <dl className="id-facts">
                  <div>
                    <dt>CGPA</dt>
                    <dd>{school.detail.replace(/^CGPA\s*/, '')}</dd>
                  </div>
                  <div>
                    <dt>Years</dt>
                    <dd>{span(school)}</dd>
                  </div>
                  <div>
                    <dt>Now</dt>
                    <dd>{finished ? 'Graduated' : `Sem ${semester} / 8`}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="id-progress" role="img" aria-label={`${Math.round(done * 100)}% through the degree`}>
              <span style={{ '--done': done }} />
            </div>
          </section>
        </div>
        <div className="resume-col">
          <h2>Here is my resume</h2>
          <Resume />
        </div>
      </div>
    </article>
  )
}

const RESUME = site.resumePath
const RESUME_NAME = site.resumeFile

function Resume() {
  const [open, setOpen] = useState(false)

  const read = (event) => {
    event.preventDefault()
    setOpen(true)
  }

  return (
    <div className="resume">
      <a className="resume-paper" href={RESUME} target="_blank" rel="noreferrer" onClick={read}>
        <img src="/resume-preview.webp" alt="First page of my resume" width="640" height="905" />
        <span className="resume-hint">
          <BookOpen size={16} aria-hidden="true" />
          Read it here
        </span>
      </a>
      <div className="resume-actions">
        <a className="button" href={RESUME} target="_blank" rel="noreferrer" onClick={read}>
          <BookOpen size={16} aria-hidden="true" />
          Read
        </a>
        <a className="button primary" href={RESUME} download={RESUME_NAME}>
          <Download size={16} aria-hidden="true" />
          Download PDF
        </a>
      </div>
      {open && <Reader setOpen={setOpen} />}
    </div>
  )
}

function Reader({ setOpen }) {
  const sheetRef = useRef(null)
  const closeRef = useRef(null)
  const [state, setState] = useState('loading')
  const close = () => setOpen(false)
  const outside = (event) => event.target === event.currentTarget && close()

  useEffect(() => {
    const root = document.getElementById('root')
    const back = document.activeElement
    root.inert = true
    document.documentElement.classList.add('is-reading')
    closeRef.current.focus()
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    let live = true
    import('./resume-sheet')
      .then(({ renderSheet }) => live && renderSheet(RESUME, sheetRef.current))
      .then(() => live && setState('ready'))
      .catch(() => live && setState('failed'))
    return () => {
      live = false
      root.inert = false
      document.documentElement.classList.remove('is-reading')
      window.removeEventListener('keydown', onKey)
      back?.focus()
    }
  }, [setOpen])

  return createPortal(
    <div className="reader" role="dialog" aria-modal="true" aria-label="My resume" onClick={outside}>
      <div className="reader-bar">
        <p className="reader-title">My resume</p>
        <a className="button primary" href={RESUME} download={RESUME_NAME}>
          <Download size={16} aria-hidden="true" />
          Download PDF
        </a>
        <button ref={closeRef} className="icon-button" type="button" aria-label="Close" onClick={close}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="reader-scroll" onClick={outside}>
        <div ref={sheetRef} className={`sheet is-${state}`}>
          <img src="/resume-preview.webp" alt="" />
        </div>
        {state === 'loading' && <span className="m3-loader reader-loader" role="status" aria-label="Loading résumé" />}
        {state === 'failed' && (
          <p className="reader-note">
            The reader couldn’t load.{' '}
            <a className="text-link" href={RESUME} target="_blank" rel="noreferrer">
              Open the PDF instead
            </a>
          </p>
        )}
      </div>
    </div>,
    document.body,
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function monthIndex(label) {
  if (label === 'Present') {
    const now = new Date()
    return now.getFullYear() * 12 + now.getMonth()
  }
  const [month, year] = label.split(' ')
  return Number(year) * 12 + MONTHS.indexOf(month)
}

function duration(fact) {
  const months = monthIndex(fact.end) - monthIndex(fact.start) + 1
  if (months < 12) return `${months} mo`
  const years = Math.floor(months / 12)
  const rest = months % 12
  return rest ? `${years} yr ${rest} mo` : `${years} yr`
}

// Year and month as numbers, like 2026·07, for the rack.
function punch(label) {
  if (label === 'Present') return null
  const [month, year] = label.split(' ')
  return `${year}·${String(MONTHS.indexOf(month) + 1).padStart(2, '0')}`
}

// The "03 / 04" counter with previous and next arrows, shared by every opened list.
function Stepper({ keys, open, onPick, noun }) {
  const at = keys.indexOf(open)
  const pad = (n) => String(n).padStart(2, '0')
  const go = (direction) => onPick(keys[(at + direction + keys.length) % keys.length])
  return (
    <>
      <p className="counter" aria-live="polite">
        <strong>{pad(at + 1)}</strong> / {pad(keys.length)}
      </p>
      <button type="button" className="icon-button" aria-label={`Previous ${noun}`} onClick={() => go(-1)}>
        <ArrowLeft size={18} />
      </button>
      <button type="button" className="icon-button" aria-label={`Next ${noun}`} onClick={() => go(1)}>
        <ArrowRight size={18} />
      </button>
    </>
  )
}

function Career({ headingRef }) {
  const keys = career.map((entry) => entry.id)
  const [open, setOpen] = useState(null)
  const openRef = useRef(open)
  const flight = useRef(null)
  const viewRef = useRef(null)

  function rectsOf(selector) {
    const rects = new Map()
    for (const el of viewRef.current?.querySelectorAll(selector) ?? []) rects.set(el.dataset.key, el.getBoundingClientRect())
    return rects
  }

  function show(key) {
    openRef.current = key
    setOpen(key)
  }

  function openJob(key) {
    viewRef.current?.closest('.stage')?.scrollTo({ top: 0 })
    flight.current = reduceMotion() ? null : { to: 'strip', from: rectsOf('.tape-face') }
    show(key)
  }

  function closeJob() {
    if (!openRef.current) return
    viewRef.current?.closest('.stage')?.scrollTo({ top: 0 })
    flight.current = reduceMotion() ? null : { to: 'cards', from: rectsOf('.mini-card') }
    show(null)
  }

  // Cards slide into the rack on open and back out on close, same order both ways.
  useLayoutEffect(() => {
    const trip = flight.current
    flight.current = null
    if (!trip) return
    const strip = viewRef.current?.querySelector('.card-rack')
    const targets = [...(viewRef.current?.querySelectorAll(trip.to === 'strip' ? '.mini-card' : '.tape-face') ?? [])]
    if (trip.to === 'strip' && strip && strip.scrollWidth > strip.clientWidth) {
      targets.forEach((el, at) =>
        el.animate([{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...FLIGHT, delay: at * 45 }),
      )
      return
    }
    fly(
      targets,
      (el) => trip.from.get(el.dataset.key),
      trip.to === 'strip'
        ? (start, el) => Math.min(start.width / el.offsetWidth, start.height / el.offsetHeight)
        : (start, el) => start.width / el.offsetWidth,
    )
  }, [open])

  const keysRef = useRef(null)
  useEffect(() => {
    keysRef.current = { closeJob, show }
  })

  useEffect(() => {
    function onKey(event) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      const ids = career.map((entry) => entry.id)
      const at = ids.indexOf(openRef.current)
      if (event.key === 'Escape') keysRef.current.closeJob()
      if (at < 0) return
      if (event.key === 'ArrowRight') keysRef.current.show(ids[(at + 1) % ids.length])
      if (event.key === 'ArrowLeft') keysRef.current.show(ids[(at - 1 + ids.length) % ids.length])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <article className="page" ref={viewRef}>
      <div className="page-head">
        <div>
          <Title headingRef={headingRef}>Here&rsquo;s my work mixtape.</Title>
        </div>
        {open ? (
          <div className="carousel-controls">
            <Stepper keys={career.map((entry) => entry.id)} open={open} onPick={show} noun="job" />
            <button type="button" className="icon-button" aria-label="Back to all jobs" onClick={closeJob}>
              <X size={18} />
            </button>
          </div>
        ) : null}
      </div>

      {open ? (
        <JobView open={open} onPick={show} />
      ) : (
        <Mixtape onOpen={openJob} />
      )}
    </article>
  )
}

// A compact cassette is 100.4 × 63.8 mm; everything below is drawn in those millimetres.
const CASSETTE = { w: 100.4, h: 63.8, hubs: [30.7, 69.7], hubY: 31, hub: 4.6, pack: 15.5 }
// Guide pins just under the window's bottom corners: the tape leaves each pack toward them.
const GUIDES = [
  [23.6, 49],
  [76.8, 49],
]

// Where a line from point (gx, gy) touches circle (cx, cy, r), on the outer side.
function tangent(cx, cy, r, gx, gy, side) {
  const dx = gx - cx
  const dy = gy - cy
  const d = Math.hypot(dx, dy)
  const base = Math.atan2(dy, dx)
  const spread = Math.acos(Math.min(1, r / d))
  const a = base + side * spread
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

// The reels, packs and tape path. Tape is conserved: what leaves one pack winds onto the other,
// and at a constant tape speed the thinner pack spins faster, like the real thing.
function Reels({ length, live, playing }) {
  const ref = useRef(null)
  const state = useRef({ p: live ? 0.45 : 0.82, angle: [0, 0], rewinding: false })
  const playingRef = useRef(playing || live)
  useEffect(() => {
    playingRef.current = playing || live
  }, [playing, live])

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const [packL, packR] = svg.querySelectorAll('.cs-pack')
    const [spinL, spinR] = svg.querySelectorAll('.cs-spin')
    const path = svg.querySelector('.cs-tape-path')
    const grains = svg.querySelectorAll('.cs-grain')
    const area = length * (CASSETTE.pack ** 2 - CASSETTE.hub ** 2)
    const [xl, xr] = CASSETTE.hubs
    const y = CASSETTE.hubY

    function draw() {
      const { p, angle } = state.current
      const rl = Math.sqrt(CASSETTE.hub ** 2 + (1 - p) * area)
      const rr = Math.sqrt(CASSETTE.hub ** 2 + p * area)
      packL.setAttribute('r', rl.toFixed(2))
      packR.setAttribute('r', rr.toFixed(2))
      ;[rl, rr].forEach((r, i) => {
        const room = r - CASSETTE.hub
        grains[i * 2].setAttribute('r', (CASSETTE.hub + room * 0.78).toFixed(2))
        grains[i * 2 + 1].setAttribute('r', (CASSETTE.hub + room * 0.4).toFixed(2))
        grains[i * 2].style.opacity = grains[i * 2 + 1].style.opacity = room > 1.2 ? '' : '0'
      })
      spinL.setAttribute('transform', `rotate(${angle[0].toFixed(1)} ${xl} ${y})`)
      spinR.setAttribute('transform', `rotate(${angle[1].toFixed(1)} ${xr} ${y})`)
      const [t1x, t1y] = tangent(xl, y, rl, ...GUIDES[0], 1).map((v, i) => v + ((i ? y : xl) - v) * 0.12)
      const [t2x, t2y] = tangent(xr, y, rr, ...GUIDES[1], -1).map((v, i) => v + ((i ? y : xr) - v) * 0.12)
      path.setAttribute(
        'd',
        `M${t1x.toFixed(2)} ${t1y.toFixed(2)}L${GUIDES[0].join(' ')}M${GUIDES[1].join(' ')}L${t2x.toFixed(2)} ${t2y.toFixed(2)}`,
      )
      return [rl, rr]
    }

    draw()
    if (reduceMotion()) return

    let frame = 0
    let last = performance.now()
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = state.current
      if (playingRef.current || s.rewinding) {
        // A full side takes longer on a longer tape; rewinding runs eight times faster, backwards.
        const rate = (s.rewinding ? -8 : 1) / (18 * length + 6)
        s.p += rate * dt
        if (s.p >= 1) {
          s.p = 1
          s.rewinding = true
        }
        if (s.p <= 0) {
          s.p = 0
          s.rewinding = false
        }
        const speed = rate * area * Math.PI * 2.2
        const [rl, rr] = draw()
        // Degrees turned = tape moved / radius. Both hubs turn the same way, anticlockwise when playing.
        s.angle[0] -= ((speed * dt) / rl) * (180 / Math.PI)
        s.angle[1] -= ((speed * dt) / rr) * (180 / Math.PI)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [length])

  const { w, h, hubs, hubY } = CASSETTE
  const teeth = [0, 60, 120, 180, 240, 300]
  return (
    <svg ref={ref} className="cassette-art" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <defs>
        <clipPath id="cassette-window">
          <rect x="22" y="21" width="56.4" height="20" rx="3" />
        </clipPath>
        <radialGradient id="cassette-pack">
          <stop offset="0" stopColor="#3a2519" />
          <stop offset="0.55" stopColor="#5c3c2a" />
          <stop offset="0.97" stopColor="#6e4a35" />
          <stop offset="1" stopColor="#2a1b13" />
        </radialGradient>
      </defs>

      {/* The shell. */}
      <rect className="cs-shell" x="0.4" y="0.4" width={w - 0.8} height={h - 0.8} rx="3.4" />
      <rect className="cs-shell-rim" x="2.4" y="2.4" width={w - 4.8} height={h - 4.8} rx="2.2" />

      {/* Behind the smoked window: packs, hubs, tape. */}
      <rect className="cs-window-back" x="22" y="21" width="56.4" height="20" rx="3" />
      <g clipPath="url(#cassette-window)">
        {/* Drawn first, so each strand starts under its pack instead of poking out of it. */}
        <path className="cs-tape-path" />
        {hubs.map((x) => (
          <g key={x}>
            <circle className="cs-pack" cx={x} cy={hubY} r={CASSETTE.hub} fill="url(#cassette-pack)" />
            <g className="cs-spin">
              {/* Dashed grain rings in the wound tape, so you can see the pack turn. */}
              <circle className="cs-grain" cx={x} cy={hubY} r={CASSETTE.hub + 1} />
              <circle className="cs-grain is-inner" cx={x} cy={hubY} r={CASSETTE.hub + 1} />
              <circle className="cs-hub" cx={x} cy={hubY} r={CASSETTE.hub} />
              <circle className="cs-hub-hole" cx={x} cy={hubY} r="2.7" />
              {teeth.map((deg) => (
                <rect
                  key={deg}
                  className="cs-hub-tooth"
                  x={x - 0.45}
                  y={hubY - 2.75}
                  width="0.9"
                  height="1.1"
                  transform={`rotate(${deg} ${x} ${hubY})`}
                />
              ))}
            </g>
          </g>
        ))}
      </g>
      <rect className="cs-window-glass" x="22" y="21" width="56.4" height="20" rx="3" />
      {/* Scale marks printed beside the window. */}
      <g className="cs-window-marks">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={36 + i * 7.1} y1="42.6" x2={36 + i * 7.1} y2={i % 2 ? 43.4 : 44} />
        ))}
      </g>

      {/* Bottom: the tape runs along the edge, seen through the openings. */}
      <line className="cs-tape-edge" x1="13" y1="62.4" x2="87.4" y2="62.4" />
      <path
        className="cs-shell-base"
        fillRule="evenodd"
        d="M16.5 50.5H83.9L88.4 63.4H12Z
           M24.6 58.6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z
           M72.6 58.6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z
           M31.4 56.6h3.6v6.8h-3.6Z M65.4 56.6h3.6v6.8h-3.6Z
           M44.2 55.8h12v7.6h-12Z"
      />

      {/* Five screws. */}
      {[
        [4.4, 4.4],
        [w - 4.4, 4.4],
        [4.4, h - 4.4],
        [w - 4.4, h - 4.4],
        [w / 2, 47.4],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`} className="cs-screw">
          <circle cx={cx} cy={cy} r="1.35" />
          <path d={`M${cx - 0.8} ${cy}H${cx + 0.8}M${cx} ${cy - 0.8}V${cy + 0.8}`} />
        </g>
      ))}
    </svg>
  )
}

// Every job is a cassette in the mixtape: the tape on its reels is as long as the job lasted.
function Mixtape({ onOpen }) {
  const months = (fact) => monthIndex(fact.end) - monthIndex(fact.start) + 1
  const longest = Math.max(...career.map((entry) => months(facts[entry.id])))
  const [hot, setHot] = useState(null)

  return (
    <ol className="tapes">
      {career.map((entry, index) => {
        const fact = facts[entry.id]
        const live = fact.end === 'Present'
        return (
          <li key={entry.id} className={`tape tone-${entry.tone}${live ? ' is-live' : ''}`} style={{ '--d': index + 1 }}>
            <button
              type="button"
              data-key={entry.id}
              className="tape-face"
              aria-label={`${fact.title} at ${fact.place}, ${span(fact)}`}
              onClick={() => onOpen(entry.id)}
              onPointerEnter={() => setHot(entry.id)}
              onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(entry.id)}
              onBlur={() => setHot(null)}
            >
              <Reels length={0.3 + 0.7 * (months(fact) / longest)} live={live} playing={hot === entry.id} />
              <span className="scribble scribble-top" aria-hidden="true">
                <span className="scribble-place">{fact.place}</span>
                <span className="scribble-title">{fact.title}</span>
              </span>
              <span className="scribble scribble-bottom" aria-hidden="true">
                <span>{live ? `${fact.start} → now` : span(fact)}</span>
                <span className="scribble-len">{live ? '▶ ' : ''}{duration(fact)}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function JobView({ open, onPick }) {
  const fact = facts[open]
  const job = career.find((entry) => entry.id === open)
  const stripRef = useRef(null)
  const live = fact.end === 'Present'
  const spec = [...job.spec, ['When', `${span(fact)} · ${duration(fact)}`], ['Built with', fact.tech.join(', ')]]

  useLayoutEffect(() => {
    const strip = stripRef.current
    const on = strip?.querySelector('.is-on')
    if (!on || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollLeft = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2
  }, [open])

  return (
    <div className="project-view">
      <ol ref={stripRef} className="card-rack" role="tablist" aria-label="Jobs">
        {career.map((entry) => {
          const on = entry.id === open
          return (
            <li key={entry.id} data-key={entry.id} className={`mini-card tone-${entry.tone}${on ? ' is-on' : ''}`}>
              <button type="button" role="tab" aria-selected={on} aria-controls="job-panel" onClick={() => onPick(entry.id)}>
                <span className="mini-reels" aria-hidden="true">
                  <span />
                  <span />
                </span>
                <span className="mini-card-text">
                  <span className="mini-card-title">{facts[entry.id].place}</span>
                  <span className="mini-card-year">
                    {facts[entry.id].end === 'Present' ? `${facts[entry.id].start} → now` : span(facts[entry.id])}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <article id="job-panel" key={open} role="tabpanel" className={`project-detail job-detail tone-${job.tone}`}>
        <header className="detail-head">
          <div className="detail-title">
            <p className="job-stamp">
              {live ? '▶ Now playing' : span(fact)} · {fact.place}
            </p>
            <h2>{fact.title}</h2>
            <p className="detail-lead">{job.lead}</p>
          </div>
          <dl className="detail-spec">
            {spec.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </header>
        <DetailRows sections={job.sections} table={job.table} />
      </article>
    </div>
  )
}

const FLIGHT = { duration: 720, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }

function center(box) {
  return [box.left + box.width / 2, box.top + box.height / 2]
}

// Each element starts at startOf(el), the rect of its counterpart, and glides home.
// Only translate and one uniform scale, so text never stretches.
function fly(elements, startOf, fit) {
  elements.forEach((el, at) => {
    const start = startOf(el)
    if (!start) return
    const box = el.getBoundingClientRect()
    const [sx, sy] = center(start)
    const [ex, ey] = center(box)
    const scale = fit(start, el)
    const style = getComputedStyle(el)
    const rest = style.transform === 'none' ? 'translate(0, 0) scale(1)' : style.transform
    el.animate(
      [
        { transform: `translate(${sx - ex}px, ${sy - ey}px) scale(${scale})`, opacity: 0.35 },
        { transform: rest, opacity: style.opacity },
      ],
      { ...FLIGHT, delay: at * 30 },
    )
  })
}

function Projects({ headingRef, id, onSlide }) {
  const valid = (key) => (projectOrder.includes(key) ? key : null)
  const [open, setOpen] = useState(() => valid(id))
  const openRef = useRef(open)
  const flight = useRef(null)
  const viewRef = useRef(null)

  // Where each disk (or mini disk) sits right now, by key.
  function rectsOf(selector) {
    const rects = new Map()
    for (const el of viewRef.current?.querySelectorAll(selector) ?? []) rects.set(el.dataset.key, el.getBoundingClientRect())
    return rects
  }

  function show(key) {
    openRef.current = key
    setOpen(key)
    onSlide(hrefFor({ page: 'projects', id: key }))
  }

  function openProject(key) {
    viewRef.current?.closest('.stage')?.scrollTo({ top: 0 })
    flight.current = reduceMotion() ? null : { to: 'strip', from: rectsOf('.disk') }
    show(key)
  }

  function closeProject() {
    if (!openRef.current) return
    viewRef.current?.closest('.stage')?.scrollTo({ top: 0 })
    flight.current = reduceMotion() ? null : { to: 'disks', from: rectsOf('.mini') }
    show(null)
  }

  function step(direction) {
    const at = projectOrder.indexOf(openRef.current)
    if (at < 0) return
    show(projectOrder[(at + direction + projectOrder.length) % projectOrder.length])
  }

  // Back and forward move the URL under us: follow it without a flight.
  useEffect(() => {
    const next = valid(id)
    if (next === openRef.current) return
    openRef.current = next
    setOpen(next)
  }, [id])

  // Disks slide up into the strip on open and drop back into the row on close.
  useLayoutEffect(() => {
    const trip = flight.current
    flight.current = null
    if (!trip) return
    const strip = viewRef.current?.querySelector('.project-strip')
    const targets = [...(viewRef.current?.querySelectorAll(trip.to === 'strip' ? '.mini' : '.disk') ?? [])]
    if (trip.to === 'strip' && strip && strip.scrollWidth > strip.clientWidth) {
      targets.forEach((el, at) =>
        el.animate([{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...FLIGHT, delay: at * 45 }),
      )
      return
    }
    fly(
      targets,
      (el) => trip.from.get(el.dataset.key),
      trip.to === 'strip'
        ? (start, el) => Math.min(start.width / el.offsetWidth, start.height / el.offsetHeight)
        : (start, el) => start.width / el.offsetWidth,
    )
  }, [open])

  const keysRef = useRef(null)
  useEffect(() => {
    keysRef.current = { closeProject, step }
  })

  useEffect(() => {
    function onKey(event) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (event.key === 'Escape') keysRef.current.closeProject()
      if (!openRef.current) return
      if (event.key === 'ArrowRight') keysRef.current.step(1)
      if (event.key === 'ArrowLeft') keysRef.current.step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const total = projectOrder.length

  return (
    <article className="page" ref={viewRef}>
      <div className="page-head">
        <div>
          <Title headingRef={headingRef}>Here&rsquo;s what I&rsquo;ve built.</Title>
        </div>
        {open ? (
          <div className="carousel-controls">
            <Stepper keys={projectOrder} open={open} onPick={show} noun="project" />
            <button type="button" className="icon-button" aria-label="Back to all projects" onClick={closeProject}>
              <X size={18} />
            </button>
          </div>
        ) : null}
      </div>

      {open ? (
        <ProjectView open={open} onPick={show} />
      ) : (
        <ol className="disks">
          {projectOrder.map((key, index) => {
            const fact = facts[key]
            return (
              <li key={key} data-key={key} className={`disk tone-${projectDetails[key].tone}`} style={{ '--d': index + 1 }}>
                <button
                  type="button"
                  className="disk-face"
                  aria-label={`${fact.title}: ${projectSentences[key]}`}
                  onClick={() => openProject(key)}
                >
                  <Floppy title={fact.title} place={fact.place} note={fact.detail} index={index} total={total} />
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </article>
  )
}

// A 3.5" floppy is 90 × 94 mm; the art is drawn in those millimetres. The label is HTML on top,
// sized off the disk's own width, so the title reads like it was written on in marker.
function Floppy({ title, place, note, index = 0, total = 1, mini = false }) {
  const clip = useId()
  return (
    <span className={mini ? 'floppy is-mini' : 'floppy'} aria-hidden="true">
      <svg className="floppy-art" viewBox="0 0 90 94">
        <defs>
          <clipPath id={clip}>
            <rect x="37" y="5" width="15" height="23" rx="1" />
          </clipPath>
        </defs>
        <path className="fl-body" d="M3 0H85L90 5V91A3 3 0 0 1 87 94H3A3 3 0 0 1 0 91V3A3 3 0 0 1 3 0Z" />
        <rect className="fl-recess" x="20" y="0" width="56" height="33" rx="1.5" />
        <rect className="fl-window" x="37" y="5" width="15" height="23" rx="1" />
        <g clipPath={`url(#${clip})`}>
          <g className="fl-media">
            <circle cx="45" cy="47" r="40" className="fl-disc" />
            <circle cx="45" cy="47" r="34" className="fl-grain" />
            <circle cx="45" cy="47" r="28" className="fl-grain" />
          </g>
        </g>
        <g className="fl-shutter">
          <rect x="31" y="0" width="27" height="31" rx="0.8" />
          <rect className="fl-shutter-slot" x="35" y="4" width="4" height="23" rx="0.6" />
          <line x1="32" y1="29" x2="57" y2="29" />
        </g>
        <path className="fl-arrow" d="M6 4L10 4L8 7Z" />
        {mini ? null : (
          <>
            <rect className="fl-label" x="9" y="38" width="72" height="53" rx="1.5" />
            <rect className="fl-label-band" x="9" y="38" width="72" height="7" rx="1.5" />
            <g className="fl-rules">
              <line x1="13" y1="60" x2="77" y2="60" />
              <line x1="13" y1="70" x2="77" y2="70" />
              <line x1="13" y1="80" x2="77" y2="80" />
            </g>
          </>
        )}
        <rect className="fl-hole" x="3.5" y="85" width="4.5" height="5" rx="0.6" />
        <rect className="fl-hole" x="82" y="85" width="4.5" height="5" rx="0.6" />
      </svg>
      {mini ? null : (
        <span className="floppy-label">
          <span className="floppy-band">
            <span>HD</span>
            <span>1.44 MB</span>
          </span>
          <span className="floppy-title">{title}</span>
          <span className="floppy-note">{place}</span>
          <span className="floppy-note is-soft">{note}</span>
          <span className="floppy-num">
            disk {index + 1} of {total}
          </span>
        </span>
      )}
    </span>
  )
}

// Project copy markup: **bold**, ==highlight==, `code`.
function rich(text) {
  return text.split(/(\*\*.+?\*\*|==.+?==|`[^`]+`)/).map((part, at) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={at}>{rich(part.slice(2, -2))}</strong>
    if (part.startsWith('==') && part.endsWith('==')) return <mark key={at}>{rich(part.slice(2, -2))}</mark>
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return <code key={at}>{part.slice(1, -1)}</code>
    return part
  })
}

// Each paragraph becomes a point; "> " notes and "$ " code blocks hang under the point before them.
function toPoints(body) {
  const points = []
  for (const block of body) {
    const extra = block.startsWith('> ') || block.startsWith('$ ')
    if (extra && points.length) points[points.length - 1].push(block)
    else points.push([block])
  }
  return points
}

// A body block: "> " is an indented note, "$ " an indented code block, anything else a paragraph.
function Block({ text }) {
  if (text.startsWith('$ ')) {
    return (
      <pre className="detail-code">
        <code>{text.split('\n').map((line) => line.replace(/^\$ /, '')).join('\n')}</code>
      </pre>
    )
  }
  if (text.startsWith('> ')) return <p className="detail-note">{rich(text.slice(2))}</p>
  return <p>{rich(text)}</p>
}

function DetailRows({ sections, table }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.heading} className={section.figure ? 'detail-row' : 'detail-row is-wide'}>
          <h3>{section.heading}</h3>
          <div className="detail-text">
            <ul className="detail-points">
              {toPoints(section.body).map((point) => (
                <li key={point[0]}>
                  {point.map((block) => (
                    <Block key={block} text={block} />
                  ))}
                </li>
              ))}
            </ul>
            {table && table.after === section.heading ? (
              <figure className="detail-table">
                <table>
                  <caption>{table.caption}</caption>
                  <thead>
                    <tr>
                      {table.columns.map((column, at) => (
                        <th key={at} scope="col">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, at) =>
                          at === 0 ? (
                            <th key={at} scope="row">
                              {cell}
                            </th>
                          ) : (
                            <td key={at}>{cell}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </figure>
            ) : null}
          </div>
          {section.figure ? (
            <p className="detail-figure">
              <strong>{section.figure.value}</strong>
              <span>{section.figure.label}</span>
            </p>
          ) : null}
        </section>
      ))}
    </>
  )
}

function ProjectView({ open, onPick }) {
  const fact = facts[open]
  const detail = projectDetails[open]
  const links = [...(fact.url ? [{ label: 'Code', href: fact.url }] : []), ...detail.links]
  const spec = [...detail.spec, ['Built with', fact.tech.join(', ')]]
  const table = detail.table
  const stripRef = useRef(null)

  // On narrow screens the strip scrolls sideways: keep the open project in view.
  useLayoutEffect(() => {
    const strip = stripRef.current
    const on = strip?.querySelector('.is-on')
    if (!on || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollLeft = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2
  }, [open])

  return (
    <div className="project-view">
      <ol ref={stripRef} className="project-strip" role="tablist" aria-label="Projects">
        {projectOrder.map((key) => {
          const on = key === open
          return (
            <li key={key} data-key={key} className={`mini tone-${projectDetails[key].tone}${on ? ' is-on' : ''}`}>
              <button
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="project-panel"
                onClick={() => onPick(key)}
              >
                <span className="mini-frame">
                  <Floppy mini />
                  <span className="mini-title">{facts[key].title}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <article id="project-panel" key={open} role="tabpanel" className={`project-detail tone-${detail.tone}`}>
        <header className="detail-head">
          <div className="detail-title">
            <h2>{fact.title}</h2>
            <p className="detail-lead">{projectSentences[open]}</p>
          </div>
          <dl className="detail-spec">
            {spec.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            {links.length ? (
              <div>
                <dt>Links</dt>
                <dd className="detail-links">
                  {links.map((link) => (
                    <a key={link.href} className="text-link" href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </header>

        <DetailRows sections={detail.sections} table={table} />
      </article>
    </div>
  )
}

function Achievements({ headingRef }) {
  const [open, setOpen] = useState(null)
  const openRef = useRef(open)
  const flight = useRef(null)
  const viewRef = useRef(null)

  // Where each pass (or mini pass) sits right now, by key.
  function rectsOf(selector) {
    const rects = new Map()
    for (const el of viewRef.current?.querySelectorAll(selector) ?? []) rects.set(el.dataset.key, el.getBoundingClientRect())
    return rects
  }

  function show(key) {
    openRef.current = key
    setOpen(key)
  }

  function openWin(key) {
    viewRef.current?.closest('.stage')?.scrollTo({ top: 0 })
    flight.current = reduceMotion() ? null : { to: 'strip', from: rectsOf('.pass') }
    show(key)
  }

  function closeWin() {
    if (!openRef.current) return
    viewRef.current?.closest('.stage')?.scrollTo({ top: 0 })
    flight.current = reduceMotion() ? null : { to: 'passes', from: rectsOf('.mini-pass') }
    show(null)
  }

  // Passes fold up into the strip on open and unfold back on close. Same order both ways, so nothing crosses.
  useLayoutEffect(() => {
    const trip = flight.current
    flight.current = null
    if (!trip) return
    const strip = viewRef.current?.querySelector('.pass-strip')
    const targets = [...(viewRef.current?.querySelectorAll(trip.to === 'strip' ? '.mini-pass' : '.pass') ?? [])]
    if (trip.to === 'strip' && strip && strip.scrollWidth > strip.clientWidth) {
      targets.forEach((el, at) =>
        el.animate([{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...FLIGHT, delay: at * 45 }),
      )
      return
    }
    // Minis fit inside the pass they leave; passes keep their width as they drop back down.
    fly(
      targets,
      (el) => trip.from.get(el.dataset.key),
      trip.to === 'strip'
        ? (start, el) => Math.min(start.width / el.offsetWidth, start.height / el.offsetHeight)
        : (start, el) => start.width / el.offsetWidth,
    )
  }, [open])

  const keysRef = useRef(null)
  useEffect(() => {
    keysRef.current = { closeWin, show }
  })

  useEffect(() => {
    function onKey(event) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      const at = achievements.indexOf(openRef.current)
      if (event.key === 'Escape') keysRef.current.closeWin()
      if (at < 0) return
      if (event.key === 'ArrowRight') keysRef.current.show(achievements[(at + 1) % achievements.length])
      if (event.key === 'ArrowLeft') keysRef.current.show(achievements[(at - 1 + achievements.length) % achievements.length])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <article className="page" ref={viewRef}>
      <div className="page-head">
        <div>
          <Title headingRef={headingRef}>I&rsquo;ve won three hackathons.</Title>
        </div>
        {open ? (
          <div className="carousel-controls">
            <Stepper keys={achievements} open={open} onPick={show} noun="hackathon" />
            <button type="button" className="icon-button" aria-label="Back to all hackathons" onClick={closeWin}>
              <X size={18} />
            </button>
          </div>
        ) : null}
      </div>

      {open ? (
        <WinView open={open} onPick={show} />
      ) : (
        <ol className="passes">
          {achievements.map((key, index) => {
            const fact = facts[key]
            const win = achievementDetails[key]
            return (
              <li key={key} data-key={key} className={`pass tone-${win.tone}`} style={{ '--d': index + 1 }}>
                <button type="button" className="pass-face" onClick={() => openWin(key)}>
                  <span className="pass-slot" aria-hidden="true" />
                  <span className="pass-top">
                    <span>{win.year}</span>
                    <span>{fact.place}</span>
                  </span>
                  <span className="pass-title">{fact.title}</span>
                  <span className="pass-built">
                    Built <strong>{win.built}</strong>
                  </span>
                  <span className="pass-stub">
                    <span className="pass-stamp" aria-hidden="true">
                      Winner
                    </span>
                    <span>
                      <small>Date</small>
                      {fact.start}
                    </span>
                    <span>
                      <small>Team</small>
                      {win.team}
                    </span>
                    {win.clock ? (
                      <span>
                        <small>Clock</small>
                        {win.clock}
                      </span>
                    ) : null}
                  </span>
                  <span className="pass-foot">
                    <span className="pass-code" aria-hidden="true" />
                    <span className="pass-cta">
                      What we built
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </article>
  )
}

function WinView({ open, onPick }) {
  const fact = facts[open]
  const win = achievementDetails[open]
  const stripRef = useRef(null)

  useLayoutEffect(() => {
    const strip = stripRef.current
    const on = strip?.querySelector('.is-on')
    if (!on || strip.scrollWidth <= strip.clientWidth) return
    strip.scrollLeft = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2
  }, [open])

  return (
    <div className="project-view">
      <ol ref={stripRef} className="pass-strip" role="tablist" aria-label="Hackathons">
        {achievements.map((key) => {
          const on = key === open
          return (
            <li key={key} data-key={key} className={`mini-pass tone-${achievementDetails[key].tone}${on ? ' is-on' : ''}`}>
              <button type="button" role="tab" aria-selected={on} aria-controls="win-panel" onClick={() => onPick(key)}>
                <span className="mini-pass-title">{facts[key].title}</span>
                <span className="mini-pass-year">{achievementDetails[key].year}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <article id="win-panel" key={open} role="tabpanel" className={`project-detail win-detail tone-${win.tone}`}>
        <header className="detail-head">
          <div className="detail-title">
            <p className="win-stamp">
              Winner · {fact.place} · {fact.start}
            </p>
            <h2>{fact.title}</h2>
            <p className="detail-lead">{win.lead}</p>
          </div>
          <dl className="detail-spec">
            {win.spec.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </header>
        <DetailRows sections={win.sections} />
      </article>
    </div>
  )
}

function Contact({ headingRef }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <article className="page">
      <Title headingRef={headingRef}>Let&rsquo;s talk.</Title>
      <p className="lead-sm">Got a project, a role, or just a question? Drop me a line, or find me on any of these.</p>
      <div className="contact-grid">
      <div className="postcard rise" style={{ '--d': 1 }}>
        <div className="postcard-inner">
          <p className="postcard-head" aria-hidden="true">
            <span>Correspondence</span>
            <strong>Post card</strong>
            <span>Address</span>
          </p>
          <p className="postcard-note">
            Hi! Email is the quickest way to reach me. Tell me what you&rsquo;re building, the role you have in mind, or
            just say hello, and I&rsquo;ll write back.
            <span className="postcard-sign">&mdash; Deepanshu</span>
          </p>
          <div className="postcard-address">
            <div className="postcard-lines">
              <span className="postcard-to">To</span>
              <p className="postcard-line postcard-name">{site.name ?? 'Deepanshu Choudhary'}</p>
              <p className="postcard-line">
                <a className="mail-link" href={`mailto:${email}`}>
                  {email}
                </a>
              </p>
              <div className="postcard-actions">
                <a className="button primary" href={`mailto:${email}`}>
                  <Mail size={16} aria-hidden="true" />
                  Write to me
                </a>
                <button type="button" className="button ghost" onClick={copy} aria-live="polite">
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy address'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ul className="stamps">
        {socials.map((item, index) => (
          <li key={item.id} className="rise" style={{ '--d': index + 2 }}>
            <a className={`stamp social-${item.id}`} href={item.url} target="_blank" rel="noreferrer me">
              <span className="stamp-face">
                <Brand id={item.id} size={26} />
                <strong>{item.label}</strong>
                <small>{item.note}</small>
              </span>
              <ArrowUpRight className="stamp-arrow" size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      </div>
    </article>
  )
}

function Missing({ headingRef, link }) {
  return (
    <article className="page">
      <Title headingRef={headingRef}>Hmm, I don&rsquo;t have a page here.</Title>
      <p>
        <a className="text-link" href="/" onClick={link('/')}>
          <ArrowLeft size={16} aria-hidden="true" />
          Take me home
        </a>
      </p>
    </article>
  )
}

