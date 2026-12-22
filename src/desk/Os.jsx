import { useEffect, useMemo, useRef, useState } from 'react'
import { Pixel } from './pixel.jsx'
import { PASSWORD } from './secret'
import { CatRun } from './CatRun.jsx'
import { Brand } from '../icons.jsx'
import { about, blogs, career, email, facts, projectOrder, projectSentences, site, socials } from '../content/site'
import './os.css'

/**
 * deskOS: the computer on the desk, as a small working desktop. It is plain DOM laid exactly over the
 * monitor's screen (Desk.jsx tracks the rect), with windows you can drag, stack, minimise and maximise.
 */

const WALLPAPERS = [
  ['grape', 'Grape', '#7b5cff'],
  ['teal', 'Teal', '#16a596'],
  ['coral', 'Coral', '#ff7a59'],
  ['night', 'Night', '#24204a'],
]

/** Each app: its window title, pixel icon, title-bar colour and default window size. */
const APPS = {
  files: { title: 'My Files', icon: 'folder', tint: '#ffd23f', size: [700, 430] },
  terminal: { title: 'Terminal', icon: 'terminal', tint: '#3ecf8e', size: [620, 370] },
  browser: { title: 'Web Browser', icon: 'globe', tint: '#8fb3ff', size: [740, 460] },
  resume: { title: 'Resume.pdf', icon: 'doc', tint: '#ff8a7a', size: [560, 500] },
  mail: { title: 'Mail', icon: 'mail', tint: '#ffb3c7', size: [540, 400] },
  notes: { title: 'Notepad', icon: 'notes', tint: '#ffe27a', size: [480, 370] },
  settings: { title: 'Control Panel', icon: 'gear', tint: '#c5b6ff', size: [500, 360] },
}
const ICONS = ['files', 'browser', 'terminal', 'resume', 'mail', 'notes', 'settings']
const BAR = 40
const NOTES_KEY = 'desk-os-notes'
const WALL_KEY = 'desk-os-wall'

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

const wallFor = (id) => WALLPAPERS.find(([w]) => w === id)?.[2] || WALLPAPERS[0][2]
const savedWall = () => (WALLPAPERS.some(([id]) => id === localStorage.getItem(WALL_KEY)) ? localStorage.getItem(WALL_KEY) : 'grape')

/** The lock screen: deskOS only opens with this page load's password (see secret.js). */
export function Lock({ size, active, onUnlock }) {
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(0)
  const [hint, setHint] = useState(false)
  const input = useRef(null)
  const now = useClock()
  // Focus the password box each time the camera arrives at the computer (the overlay fades in over ~260ms).
  useEffect(() => {
    if (!active) return
    const id = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 320)
    return () => window.clearTimeout(id)
  }, [active])

  function submit(event) {
    event.preventDefault()
    if (value.trim().toLowerCase() === PASSWORD) return onUnlock()
    setWrong((n) => n + 1)
    setValue('')
  }

  return (
    <div className="os os-lock" style={{ width: size.w, height: size.h, backgroundColor: wallFor(savedWall()) }}>
      <div className="os-lock-time">
        <b>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b>
        <span>{now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </div>
      <form key={wrong} className={`os-lock-card${wrong ? ' is-wrong' : ''}`} onSubmit={submit}>
        <span className="os-lock-face">
          <Pixel name="user" size={64} />
        </span>
        <b>{site.givenName}</b>
        <div className="os-lock-row">
          <input
            ref={input}
            type="password"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Password"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            aria-label="Password"
          />
          <button type="submit" className="os-btn" aria-label="Unlock">
            &gt;
          </button>
        </div>
        <p className="os-lock-msg">
          {wrong ? 'Wrong password. Try again.' : 'This computer is locked.'}{' '}
          <button type="button" onClick={() => setHint(true)}>
            Forgot it?
          </button>
        </p>
        {hint && <p className="os-lock-hint">I scribbled it in pencil on the paper on my desk.</p>}
      </form>
    </div>
  )
}

export function Os({ size, dark, term, navigate, toggleTheme, onExit, onLock }) {
  const [wins, setWins] = useState([])
  const [menu, setMenu] = useState(false)
  const [picked, setPicked] = useState(null)
  const [wall, setWall] = useState(savedWall)
  const z = useRef(10)
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, [])
  const area = { w: size.w, h: size.h - BAR }
  const now = useClock()

  useEffect(() => {
    localStorage.setItem(WALL_KEY, wall)
    window.dispatchEvent(new Event('desk-os-wall'))
  }, [wall])

  // Opens the Files window on the first visit so there is something to see straight away.
  useEffect(() => {
    open('files')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function open(app, props = {}) {
    setMenu(false)
    setWins((list) => {
      const found = list.find((w) => w.app === app)
      if (found) return list.map((w) => (w === found ? { ...w, min: false, z: ++z.current, props: { ...w.props, ...props } } : w))
      const [dw, dh] = APPS[app].size
      const w = Math.min(dw, area.w - 16)
      const h = Math.min(dh, area.h - 16)
      const n = list.length
      const x = clamp((area.w - w) / 2 + (n - 1) * 26, 8, area.w - w - 8)
      const y = clamp((area.h - h) / 2 + (n - 1) * 22, 8, area.h - h - 8)
      return [...list, { id: `${app}-${Date.now()}`, app, x, y, w, h, z: ++z.current, min: false, max: area.w < 640, props }]
    })
  }
  const patch = (id, change) => setWins((list) => list.map((w) => (w.id === id ? { ...w, ...change } : w)))
  const raise = (id) => patch(id, { z: ++z.current, min: false })
  const close = (id) => setWins((list) => list.filter((w) => w.id !== id))
  const top = wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0]

  function onTask(w) {
    if (w.min) raise(w.id)
    else if (top?.id === w.id) patch(w.id, { min: true })
    else raise(w.id)
  }

  const ctx = { open, navigate, toggleTheme, term, dark, wall, setWall, onExit, onLock }
  const background = wallFor(wall)

  return (
    <div
      className="os"
      style={{ width: size.w, height: size.h, backgroundColor: background }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget || event.target.classList.contains('os-icons')) {
          setPicked(null)
          setMenu(false)
        }
      }}
    >
      <div className="os-icons">
        {ICONS.map((app) => {
          const { title, icon } = APPS[app]
          return (
            <button
              key={app}
              type="button"
              className={`os-icon${picked === app ? ' is-picked' : ''}`}
              onClick={() => (coarse ? open(app) : setPicked(app))}
              onDoubleClick={() => open(app)}
              onKeyDown={(event) => event.key === 'Enter' && open(app)}
            >
              <span className="os-icon-art">
                <Pixel name={icon} size={40} />
              </span>
              <span className="os-icon-label">{title}</span>
            </button>
          )
        })}
      </div>

      {wins.map((w) => (
        <Window
          key={w.id}
          win={w}
          area={area}
          focused={top?.id === w.id}
          onRaise={() => raise(w.id)}
          onClose={() => close(w.id)}
          onMin={() => patch(w.id, { min: true })}
          onMax={() => patch(w.id, { max: !w.max })}
          onMove={(change) => patch(w.id, change)}
        >
          <App app={w.app} props={w.props} ctx={ctx} />
        </Window>
      ))}

      {menu && <StartMenu ctx={ctx} onClose={() => setMenu(false)} />}

      <div className="os-bar" style={{ height: BAR }}>
        <button
          type="button"
          className={`os-start${menu ? ' is-on' : ''}`}
          aria-label="Start"
          aria-expanded={menu}
          onClick={() => setMenu((v) => !v)}
        >
          <Pixel name="star" size={18} />
          <span>Start</span>
        </button>
        <div className="os-tasks">
          {wins.map((w) => {
            const { title, icon } = APPS[w.app]
            return (
              <button
                key={w.id}
                type="button"
                className={`os-task${top?.id === w.id ? ' is-top' : ''}${w.min ? ' is-min' : ''}`}
                onClick={() => onTask(w)}
              >
                <Pixel name={icon} size={16} />
                <span>{title}</span>
              </button>
            )
          })}
        </div>
        <div className="os-tray">
          <button type="button" className="os-tray-btn" aria-label="Flip the lights" title="Flip the lights" onClick={(event) => toggleTheme(event.currentTarget)}>
            <Pixel name={dark ? 'sun' : 'moon'} size={18} />
          </button>
          <span className="os-clock">
            <b>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b>
            <small>{now.toLocaleDateString([], { day: 'numeric', month: 'short' })}</small>
          </span>
        </div>
      </div>
    </div>
  )
}

function StartMenu({ ctx, onClose }) {
  return (
    <div className="os-menu" role="menu">
      <div className="os-menu-head">
        <Pixel name="star" size={28} />
        <div>
          <b>{site.name}</b>
          <small>{site.jobTitle}</small>
        </div>
      </div>
      <div className="os-menu-apps">
        {ICONS.map((app) => {
          const { title, icon } = APPS[app]
          return (
            <button key={app} type="button" role="menuitem" onClick={() => ctx.open(app)}>
              <Pixel name={icon} size={20} />
              {title}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        role="menuitem"
        className="os-menu-off"
        onClick={() => {
          onClose()
          ctx.onLock()
        }}
      >
        <Pixel name="lock" size={18} /> Lock
      </button>
      <button
        type="button"
        role="menuitem"
        className="os-menu-off is-last"
        onClick={() => {
          onClose()
          ctx.onExit()
        }}
      >
        Back to the desk
      </button>
    </div>
  )
}

function Window({ win, area, focused, onRaise, onClose, onMin, onMax, onMove, children }) {
  const { title, icon, tint } = APPS[win.app]
  const drag = useRef(null)
  const box = win.max ? { x: 0, y: 0, w: area.w, h: area.h } : win
  const scale = useRef(1)

  function start(event, mode) {
    if (event.button !== 0 || (mode === 'move' && event.target.closest('button'))) return
    event.preventDefault()
    onRaise()
    if (win.max && mode === 'move') return
    // The OS is drawn scaled; work out screen px per OS px from the element itself.
    const os = event.currentTarget.closest('.os')
    scale.current = os.getBoundingClientRect().width / os.offsetWidth || 1
    drag.current = { mode, sx: event.clientX, sy: event.clientY, x: win.x, y: win.y, w: win.w, h: win.h }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function move(event) {
    const d = drag.current
    if (!d) return
    const dx = (event.clientX - d.sx) / scale.current
    const dy = (event.clientY - d.sy) / scale.current
    if (d.mode === 'move') onMove({ x: clamp(d.x + dx, 40 - d.w, area.w - 40), y: clamp(d.y + dy, 0, area.h - 30) })
    else onMove({ w: clamp(d.w + dx, 280, area.w - d.x), h: clamp(d.h + dy, 180, area.h - d.y) })
  }
  const end = () => (drag.current = null)

  return (
    <section
      className={`os-win${focused ? ' is-focused' : ''}${win.min ? ' is-min' : ''}${win.max ? ' is-max' : ''}`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, zIndex: win.z, '--tint': tint }}
      onPointerDown={onRaise}
      aria-label={title}
    >
      <header
        className="os-win-bar"
        onPointerDown={(event) => start(event, 'move')}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={(event) => !event.target.closest('button') && onMax()}
      >
        <Pixel name={icon} size={16} />
        <span className="os-win-title">{title}</span>
        <div className="os-win-ctl">
          <button type="button" aria-label="Minimise" onClick={onMin}>
            <Glyph d="M2 9h8v2H2z" />
          </button>
          <button type="button" aria-label={win.max ? 'Restore' : 'Maximise'} onClick={onMax}>
            <Glyph d={win.max ? 'M4 1h7v7h-2V3H4zM1 4h7v7H1zM3 6v3h3V6z' : 'M1 1h10v10H1zM3 4v5h6V4z'} />
          </button>
          <button type="button" className="is-close" aria-label="Close" onClick={onClose}>
            <Glyph d="M1 1h2v2H1zM3 3h2v2H3zM5 5h2v2H5zM7 3h2v2H7zM9 1h2v2H9zM3 7h2v2H3zM1 9h2v2H1zM7 7h2v2H7zM9 9h2v2H9z" />
          </button>
        </div>
      </header>
      <div className="os-win-body">{children}</div>
      {!win.max && (
        <span
          className="os-win-grip"
          aria-hidden="true"
          onPointerDown={(event) => start(event, 'size')}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
      )}
    </section>
  )
}

/** A 12×12 pixel glyph for the window buttons. */
function Glyph({ d }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}

function App({ app, props, ctx }) {
  if (app === 'files') return <Files ctx={ctx} {...props} />
  if (app === 'terminal') return <Terminal term={ctx.term} />
  if (app === 'browser') return <Browser ctx={ctx} {...props} />
  if (app === 'resume') return <Resume />
  if (app === 'mail') return <MailApp />
  if (app === 'notes') return <Notes />
  if (app === 'settings') return <SettingsApp ctx={ctx} />
  return null
}

/* ---------- Files ---------- */

const FOLDERS = [
  ['projects', 'Projects', projectOrder],
  ['work', 'Experience', career.map((c) => c.id).filter((id) => facts[id])],
  ['wins', 'Achievements', Object.values(facts).filter((f) => f.kind === 'win').map((f) => f.id)],
]

function Files({ ctx }) {
  const [folder, setFolder] = useState('projects')
  const [item, setItem] = useState(null)
  const ids = FOLDERS.find(([id]) => id === folder)?.[2] || []
  const fact = item && facts[item]
  const blurb = fact && ((folder === 'work' && career.find((c) => c.id === fact.id)?.sentence) || projectSentences[fact.id])

  return (
    <div className="os-files">
      <nav className="os-side">
        {FOLDERS.map(([id, label, list]) => (
          <button
            key={id}
            type="button"
            className={folder === id ? 'is-on' : ''}
            onClick={() => {
              setFolder(id)
              setItem(null)
            }}
          >
            <Pixel name="folder" size={16} />
            {label}
            <small>{list.length}</small>
          </button>
        ))}
      </nav>
      <div className="os-files-main">
        <div className="os-path">
          <span>~</span>
          <span aria-hidden="true">&gt;</span>
          <span>{FOLDERS.find(([id]) => id === folder)?.[1]}</span>
          {fact && (
            <>
              <span aria-hidden="true">&gt;</span>
              <span>{fact.title}</span>
            </>
          )}
        </div>
        {fact ? (
          <article className="os-doc">
            <button type="button" className="os-link-btn" onClick={() => setItem(null)}>
              &lt; Back
            </button>
            <h3>{fact.title}</h3>
            <p className="os-dim">
              {[fact.place, fact.detail, [fact.start, fact.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')}
            </p>
            {blurb && <p>{blurb}</p>}
            {fact.tech?.length > 0 && (
              <div className="os-chips">
                {fact.tech.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}
            <div className="os-actions">
              {fact.kind === 'project' && (
                <button type="button" className="os-btn" onClick={() => ctx.navigate(`/projects/${fact.id}`)}>
                  Open page &gt;
                </button>
              )}
              {fact.url && (
                <a className="os-btn ghost" href={fact.url} target="_blank" rel="noreferrer">
                  Source
                </a>
              )}
            </div>
          </article>
        ) : (
          <div className="os-grid">
            {ids.map((id) => (
              <button key={id} type="button" className="os-file" onClick={() => setItem(id)}>
                <Pixel name="folder" size={40} className="os-file-art" />
                <span>{facts[id].title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- Terminal ---------- */

function Terminal({ term }) {
  const input = useRef(null)
  const scroller = useRef(null)
  useEffect(() => {
    scroller.current?.scrollTo(0, scroller.current.scrollHeight)
  }, [term.lines])
  useEffect(() => input.current?.focus({ preventScroll: true }), [])

  return (
    <div className="os-term" ref={scroller} onPointerUp={() => window.getSelection()?.isCollapsed && input.current?.focus({ preventScroll: true })}>
      {term.lines.map((line, i) => (
        <div key={i} className={line.startsWith('$ ') ? 'is-cmd' : ''}>
          {line || ' '}
        </div>
      ))}
      <form className="os-term-row" onSubmit={term.submit}>
        <span>$</span>
        <input
          ref={input}
          value={term.value}
          onChange={(event) => term.setValue(event.target.value)}
          onKeyDown={term.onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          enterKeyHint="send"
          aria-label="Terminal command. Type help to start."
        />
      </form>
    </div>
  )
}

/* ---------- Browser ---------- */

const HOME_URL = `${site.domain}/blogs`

function Browser({ ctx, slug: initial = null }) {
  const [stack, setStack] = useState([initial])
  const [at, setAt] = useState(0)
  const slug = stack[at]
  const post = blogs.find((b) => b.slug === slug)
  const playing = slug === 'cat-run'
  const go = (next) => {
    setStack((s) => [...s.slice(0, at + 1), next])
    setAt((n) => n + 1)
  }

  return (
    <div className="os-browser">
      <div className="os-browser-bar">
        <button type="button" aria-label="Back" disabled={at === 0} onClick={() => setAt((n) => n - 1)}>
          &lt;
        </button>
        <button type="button" aria-label="Forward" disabled={at >= stack.length - 1} onClick={() => setAt((n) => n + 1)}>
          &gt;
        </button>
        <button type="button" aria-label="Home" onClick={() => slug !== null && go(null)}>
          Home
        </button>
        <div className="os-url">
          <Pixel name="globe" size={16} />
          {playing ? 'desk://offline/cat-run' : post ? `${HOME_URL}/${post.slug}` : HOME_URL}
        </div>
      </div>
      <div className="os-browser-marks">
        <button type="button" className="os-mark-game" onClick={() => slug !== 'cat-run' && go('cat-run')}>
          <Pixel name="cat" size={14} />
          Cat Run
        </button>
        {socials.map((s) => (
          <a key={s.id} href={s.url} target="_blank" rel="noreferrer" title={s.note}>
            <Brand id={s.id} size={12} />
            {s.label}
          </a>
        ))}
      </div>
      <div className="os-page">
        {playing ? (
          <CatRun />
        ) : post ? (
          <article>
            <p className="os-dim">{post.summary}</p>
            <h2>{post.title}</h2>
            {post.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="os-actions">
              <button type="button" className="os-btn" onClick={() => ctx.navigate(`/blogs/${post.slug}`)}>
                Read on the site &gt;
              </button>
              <a className="os-btn ghost" href={post.source} target="_blank" rel="noreferrer">
                Source
              </a>
            </div>
          </article>
        ) : (
          <>
            <h2>Notes from the desk</h2>
            <p className="os-dim">Short write-ups of things I built.</p>
            <button type="button" className="os-offline" onClick={() => go('cat-run')}>
              <Pixel name="cat" size={32} />
              <span>
                <b>Offline? Play Cat Run</b>
                <small>Hop the cacti. Space or tap to jump.</small>
              </span>
            </button>
            <ul className="os-posts">
              {blogs.map((b) => (
                <li key={b.slug}>
                  <button type="button" onClick={() => go(b.slug)}>
                    <b>{b.title}</b>
                    <span>{b.summary}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- Resume ---------- */

function Resume() {
  return (
    <div className="os-pdf">
      <div className="os-pdf-bar">
        <span>{site.resumeFile}</span>
        <a className="os-btn ghost" href={site.resumePath} download={site.resumeFile}>
          Download
        </a>
        <a className="os-btn ghost" href={site.resumePath} target="_blank" rel="noreferrer">
          Open
        </a>
      </div>
      <iframe title="Resume" src={`${site.resumePath}#toolbar=0&view=FitH`} />
    </div>
  )
}

/* ---------- Mail ---------- */

function MailApp() {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const href = `mailto:${email}?subject=${encodeURIComponent(subject || 'Hello from your desk')}&body=${encodeURIComponent(body)}`
  return (
    <form className="os-mail" onSubmit={(event) => event.preventDefault()}>
      <label>
        <span>To</span>
        <input value={email} readOnly />
      </label>
      <label>
        <span>Subject</span>
        <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Hello from your desk" />
      </label>
      <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write something nice…" />
      <div className="os-actions">
        <span className="os-dim">Opens in your own mail app.</span>
        <a className="os-btn" href={href}>
          Send
        </a>
      </div>
    </form>
  )
}

/* ---------- Notes ---------- */

const NOTE_SEED = `about.txt\n\n${about}\n\n— feel free to type here, it stays on this computer.`

function Notes() {
  const [text, setText] = useState(() => localStorage.getItem(NOTES_KEY) ?? NOTE_SEED)
  useEffect(() => {
    const id = window.setTimeout(() => localStorage.setItem(NOTES_KEY, text), 300)
    return () => window.clearTimeout(id)
  }, [text])
  return <textarea className="os-notes" value={text} onChange={(event) => setText(event.target.value)} spellCheck="false" />
}

/* ---------- Settings ---------- */

function SettingsApp({ ctx }) {
  return (
    <div className="os-settings">
      <h3>Wallpaper</h3>
      <div className="os-walls" role="radiogroup" aria-label="Wallpaper">
        {WALLPAPERS.map(([id, label, bg]) => (
          <button key={id} type="button" role="radio" aria-checked={ctx.wall === id} onClick={() => ctx.setWall(id)}>
            <span style={{ background: bg }} />
            {label}
          </button>
        ))}
      </div>
      <h3>Lights</h3>
      <button type="button" className="os-btn ghost" onClick={(event) => ctx.toggleTheme(event.currentTarget)}>
        <Pixel name={ctx.dark ? 'sun' : 'moon'} size={16} />
        {ctx.dark ? 'Turn the lights on' : 'Turn the lights off'}
      </button>
      <h3>About this computer</h3>
      <p className="os-dim">
        deskOS 1.0 · built by {site.name} with React and three.js · {site.domain}
      </p>
    </div>
  )
}
