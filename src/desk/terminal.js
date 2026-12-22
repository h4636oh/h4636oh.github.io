import { useRef, useState } from 'react'
import { blogs, email, facts, home, projectOrder, site } from '../content/site'

const PAGES = ['about', 'skills', 'career', 'projects', 'achievements', 'blogs', 'contact']

const HELP = [
  'help              this list',
  'ls                pages on this site',
  'open <page>       go to a page (try: open projects)',
  'projects          what I have built',
  'blogs             what I have written',
  'whoami            who is at this desk',
  'resume            open my resume',
  'contact           how to reach me',
  'lights            flip day and night',
  'clear             wipe the screen',
  'exit              back to the desk',
]

export const APPS = [
  ['Projects', '/projects'],
  ['Blogs', '/blogs'],
  ['Resume', site.resumePath],
  ['Contact', '/contact'],
]

/** Where the theme-flip circle starts when the computer flips the lights. */
const screenOrigin = {
  getBoundingClientRect: () => ({ left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 }),
}

function run(input, { navigate, toggleTheme, back }) {
  const [cmd = '', ...args] = input.trim().split(/\s+/)
  const arg = args.join(' ').toLowerCase().replace(/^\//, '')
  switch (cmd.toLowerCase()) {
    case '':
      return []
    case 'help':
      return HELP
    case 'ls':
      return [PAGES.map((p) => `${p}/`).join('  ')]
    case 'cd':
    case 'open': {
      if (arg === '' || arg === '~' || arg === 'home') return ['already home.']
      const page = PAGES.find((p) => p === arg || p.startsWith(arg))
      if (!page) return [`open: no such page: ${arg}`]
      window.setTimeout(() => navigate(`/${page}`), 250)
      return [`opening /${page} ...`]
    }
    case 'projects':
      return projectOrder.map((id) => `${facts[id].title.padEnd(18)} ${facts[id].place}`)
    case 'blogs':
      return blogs.map((post) => `- ${post.title}`)
    case 'whoami':
      return [`${site.name}. ${home.line}`, site.description]
    case 'resume':
      window.open(site.resumePath, '_blank', 'noopener')
      return ['opening resume.pdf in a new tab ...']
    case 'contact':
    case 'email':
      return [email, 'or type: open contact']
    case 'lights':
    case 'theme':
      toggleTheme(screenOrigin)
      return ['*click*']
    case 'exit':
    case 'logout':
      back()
      return ['bye.']
    case 'sudo':
      return ['nice try.']
    default:
      return [`${cmd}: command not found. type help`]
  }
}

export function useTerminal({ navigate, toggleTheme, back }) {
  const [lines, setLines] = useState(() => [
    `Last login: ${new Date().toDateString()} on desk`,
    `Hi, I'm ${site.givenName}. Type help to look around.`,
  ])
  const [value, setValue] = useState('')
  const history = useRef({ list: [], at: 0 })

  function submit(event) {
    event.preventDefault()
    const cmd = value
    setValue('')
    if (cmd.trim()) history.current = { list: [...history.current.list, cmd], at: history.current.list.length + 1 }
    if (cmd.trim() === 'clear') return setLines([])
    const out = run(cmd, { navigate, toggleTheme, back })
    setLines((prev) => [...prev, `$ ${cmd}`, ...out].slice(-80))
  }

  function onKeyDown(event) {
    const h = history.current
    if (event.key === 'ArrowUp' && h.at > 0) {
      event.preventDefault()
      h.at -= 1
      setValue(h.list[h.at])
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      h.at = Math.min(h.at + 1, h.list.length)
      setValue(h.list[h.at] ?? '')
    }
  }

  function openApp(href) {
    if (href.endsWith('.pdf')) window.open(href, '_blank', 'noopener')
    else navigate(href)
  }

  return { lines, value, setValue, submit, onKeyDown, openApp }
}
