/**
 * The computer's password: a fresh one on every page load (a short word plus two digits, easy to type).
 * It is hidden in pencil in the corner of the paper on the desk (Notepad.jsx), and the lock screen
 * (Os.jsx) hints at where to look.
 */
const WORDS = ['pixel', 'cactus', 'coffee', 'mango', 'orbit', 'noodle', 'comet', 'waffle', 'pepper', 'kitty', 'tofu', 'neon', 'toast', 'plum']

function pick(n) {
  const buf = new Uint32Array(1)
  crypto.getRandomValues(buf)
  return buf[0] % n
}

export const PASSWORD = `${WORDS[pick(WORDS.length)]}${String(pick(90) + 10)}`
