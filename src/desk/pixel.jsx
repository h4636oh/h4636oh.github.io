/**
 * Windoze's pixel-art icons: 16×16 grids, one character per pixel, drawn as crisp SVG rects (and onto the
 * idle-screen canvas by Screen.jsx). '.' is transparent.
 */
export const INK = {
  k: '#141414',
  w: '#ffffff',
  c: '#fff4dc',
  y: '#ffd23f',
  o: '#f39a1e',
  b: '#4d7cfe',
  l: '#a9c6ff',
  g: '#3ecf8e',
  d: '#1f9d63',
  r: '#ff5c5c',
  p: '#ff8fab',
  s: '#c9c6bd',
  a: '#8a877f',
  n: '#232042',
  v: '#7b5cff',
}

function gear() {
  const rows = []
  for (let y = 0; y < 16; y++) {
    let row = ''
    for (let x = 0; x < 16; x++) {
      const dx = x - 7.5
      const dy = y - 7.5
      const r = Math.hypot(dx, dy)
      const tooth = Math.cos(Math.atan2(dy, dx) * 8) > 0.15
      const outer = tooth ? 7.6 : 5.9
      if (r > outer || r < 2) row += '.'
      else if (r > outer - 1.1 || r < 3.1) row += 'k'
      else row += 's'
    }
    rows.push(row)
  }
  return rows
}

/** Pads a short sprite to 16×16, feet on the bottom row. */
function cat(rows) {
  const fit = rows.map((r) => r.slice(0, 16).padEnd(16, '.'))
  return [...Array(16 - fit.length).fill('................'), ...fit]
}

export const PIXELS = {
  folder: [
    '................',
    '................',
    '..kkkkkk........',
    '.kyyyyyyk.......',
    '.kyyyyyyykkkkkk.',
    '.kyyyyyyyyyyyyyk',
    '.koooooooooooook',
    '.kyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyyk',
    '.koooooooooooook',
    '.kkkkkkkkkkkkkkk',
    '................',
    '................',
  ],
  globe: [
    '................',
    '.....kkkkkk.....',
    '...kkbbggbbkk...',
    '..kbbbgggbbbbk..',
    '..kbbggggbbggk..',
    '.kbbbbgggbbgggk.',
    '.kbbbbbggbbbggk.',
    '.kbbbbbbbbbbbbk.',
    '.kbbggbbbbbbbbk.',
    '.kbgggggbbbbbbk.',
    '..kbggggbbbbbk..',
    '..kbbgggbbbbbk..',
    '...kkbbbbbbkk...',
    '.....kkkkkk.....',
    '................',
    '................',
  ],
  terminal: [
    '................',
    'kkkkkkkkkkkkkkkk',
    'kaaaaaaaaaaarygk',
    'kkkkkkkkkkkkkkkk',
    'knnnnnnnnnnnnnnk',
    'kngnnnnnnnnnnnnk',
    'knnggnnnnnnnnnnk',
    'knnnnggnnnnnnnnk',
    'knnggnnnnnnnnnnk',
    'kngnnnnggggnnnnk',
    'knnnnnnnnnnnnnnk',
    'knnnnnnnnnnnnnnk',
    'kkkkkkkkkkkkkkkk',
    '................',
    '................',
    '................',
  ],
  doc: [
    '...kkkkkkkk.....',
    '...kwwwwwwkk....',
    '...kwwwwwwkwk...',
    '...kwrrrrwkkkk..',
    '...kwwwwwwwwwk..',
    '...kwssssssswk..',
    '...kwwwwwwwwwk..',
    '...kwssssssswk..',
    '...kwwwwwwwwwk..',
    '...kwsssssswwk..',
    '...kwwwwwwwwwk..',
    '...kwrrrwwwwwk..',
    '...kwwwwwwwwwk..',
    '...kkkkkkkkkkk..',
    '................',
    '................',
  ],
  mail: [
    '................',
    '................',
    '................',
    'kkkkkkkkkkkkkkkk',
    'kwkwwwwwwwwwwkwk',
    'kwwkwwwwwwwwkwwk',
    'kwwwkwwwwwwkwwwk',
    'kwwwwkwwwwkwwwwk',
    'kwwwwwkrrkwwwwwk',
    'kwwwwkwrrwkwwwwk',
    'kwwwkwwwwwwkwwwk',
    'kwwkwwwwwwwwkwwk',
    'kkkkkkkkkkkkkkkk',
    '................',
    '................',
    '................',
  ],
  notes: [
    '..k.k.k.k.k.k...',
    '.kkkkkkkkkkkkk..',
    '.kyyyyyyyyyyyk..',
    '.kyaaaaaaaaayk..',
    '.kyyyyyyyyyyyk..',
    '.kyaaaaaaaaayk..',
    '.kyyyyyyyyyyyk..',
    '.kyaaaaaaayyyk..',
    '.kyyyyyyyyyyyk..',
    '.kyaaaaaaaaayk..',
    '.kyyyyyyyyyyyk..',
    '.kyaaaayyyyyyk..',
    '.kyyyyyyyyyyyk..',
    '.kkkkkkkkkkkkk..',
    '................',
    '................',
  ],
  gear: gear(),
  note: [
    '................',
    '.......kkkk.....',
    '.......kyykk....',
    '.......kyyyyk...',
    '.......kykkyyk..',
    '.......kyk.kyk..',
    '.......kyk..kk..',
    '.......kyk......',
    '.......kyk......',
    '...kkkkkyk......',
    '..kyyyyyyk......',
    '.kyyyyyyyk......',
    '.kyoyyyyyk......',
    '..kooyyyk.......',
    '...kkkkk........',
    '................',
  ],
  cat: cat([
    '..........kk..k.',
    '..........kpkkpk',
    'k........kooooook',
    'ok.......kokooko',
    '.ok......kooooook',
    '..kkkkkkkkoopoook',
    '..kooooooooooook',
    '..kowwooooooook.',
    '..kowwwoooooook.',
    '..kkoookkkoook..',
    '...ko.ko..ko.ko.',
    '...kk.kk..kk.kk.',
  ]),
  catB: cat([
    '..........kk..k.',
    '..........kpkkpk',
    '.........kooooook',
    'kk.......kokooko',
    '.ok......kooooook',
    '..kkkkkkkkoopoook',
    '..kooooooooooook',
    '..kowwooooooook.',
    '..kowwwoooooook.',
    '..kkoookkkoook..',
    '..ko..kokko..ko.',
    '..kk...kkk...kk.',
  ]),
  lock: [
    '................',
    '.....kkkkkk.....',
    '....kssssssk....',
    '...kssk..kssk...',
    '...ksk....ksk...',
    '...ksk....ksk...',
    '..kkkkkkkkkkkk..',
    '..kyyyyyyyyyyk..',
    '..kyoooooooooyk.',
    '..kyyyykkyyyyk..',
    '..kyyyykkyyyyk..',
    '..kyoooookooyk..',
    '..kyyyyyyyyyyk..',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ],
  user: [
    '................',
    '.....kkkkkk.....',
    '....kppppppk....',
    '...kppppppppk...',
    '...kppkppkppk...',
    '...kppppppppk...',
    '...kppkkkkppk...',
    '....kppppppk....',
    '.....kkkkkk.....',
    '...kkvvvvvvkk...',
    '..kvvvvvvvvvvk..',
    '.kvvvvvvvvvvvvk.',
    '.kvvvvvvvvvvvvk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
  ],
  star: [
    '.......kk.......',
    '......kyyk......',
    '......kyyk......',
    '.....kyyyyk.....',
    'kkkkkkyyyykkkkkk',
    'kyyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyk.',
    '..kyyyyyyyyyyk..',
    '...kyyyyyyyyk...',
    '...kyyyyyyyyk...',
    '..kyyyyyyyyyyk..',
    '..kyyyykkyyyyk..',
    '.kyyykk..kkyyyk.',
    '.kyykk....kkyyk.',
    '.kkk........kkk.',
    '................',
  ],
  sun: [
    '................',
    '.......kk.......',
    '..kk...kk...kk..',
    '..kk.......kk...',
    '......kkkk......',
    '.....kyyyyk.....',
    '....kyyyyyyk....',
    'kk..kyyyyyyk..kk',
    'kk..kyyyyyyk..kk',
    '....kyyyyyyk....',
    '.....kyyyyk.....',
    '......kkkk......',
    '..kk.......kk...',
    '..kk...kk...kk..',
    '.......kk.......',
    '................',
  ],
  moon: [
    '................',
    '......kkkk......',
    '....kkllllk.....',
    '...kllllkk......',
    '..klllk.........',
    '..kllk..........',
    '.klllk..........',
    '.klllk..........',
    '.kllllk.........',
    '.klllllkk.....k.',
    '..klllllllkkkk..',
    '..kllllllllllk..',
    '...kkllllllkk...',
    '.....kkkkkk.....',
    '................',
    '................',
  ],
}

export function Pixel({ name, size = 32, className }) {
  const rows = PIXELS[name]
  const rects = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < 16) {
      const ch = row[x]
      if (ch === '.' || !ch) {
        x++
        continue
      }
      let run = 1
      while (row[x + run] === ch) run++
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} fill={INK[ch]} />)
      x += run
    }
  })
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  )
}

/** Paints a pixel icon onto a 2D canvas at (x, y), `size` pixels square. */
export function paintPixel(ctx, name, x, y, size) {
  const px = size / 16
  PIXELS[name].forEach((row, j) => {
    for (let i = 0; i < 16; i++) {
      const ch = row[i]
      if (ch === '.' || !ch) continue
      ctx.fillStyle = INK[ch]
      ctx.fillRect(Math.round(x + i * px), Math.round(y + j * px), Math.ceil(px), Math.ceil(px))
    }
  })
}
