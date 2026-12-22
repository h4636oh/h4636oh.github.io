/**
 * Shown while the 3D desk loads: the same desk drawn in ink, stroke by stroke, then washed with colour.
 * Laid out to sit where the 3D desk will appear, so the scene seems to grow out of the drawing.
 */
const STROKES = [
  // Window, mullion and sill
  'M121 24 H864 V365 H121 Z',
  'M564 24 V365',
  'M100 352 H876 L872 370 H104 Z',
  // Skyline seen through the glass
  'M150 365 V250 H190 V200 H228 V280 H262 V170 H300 V300 M330 365 V230 H372 V150 H404 V260 M600 365 V210 H640 V140 H676 V250 H712 V190 H748 V300 H790 V230 H830 V365',
  // Desk top and front edge
  'M52 504 H951 L1007 607 H2 Z',
  'M2 607 V618 H1007 V607',
  // Legs
  'M60 618 V760 M84 618 V760 M926 618 V760 M950 618 V760',
  // Monitor, screen, stand
  'M255 282 H587 Q593 282 593 288 V467 Q593 473 587 473 H255 Q249 473 249 467 V288 Q249 282 255 282 Z',
  'M266 294 H576 V446 H266 Z',
  'M408 473 V517 M433 473 V517 M372 520 Q421 508 470 520 Q421 530 372 520 Z',
  // Tower and its fans
  'M592 298 H726 V538 H592 Z',
  'M608 316 H710 V524 H608 Z',
  'M686 373 m-27 0 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0 M686 432 m-27 0 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0 M686 491 m-27 0 a27 27 0 1 0 54 0 a27 27 0 1 0 -54 0',
  // Mat, keyboard, mouse
  'M300 532 H612 L632 574 H282 Z',
  'M318 528 H540 L552 558 H306 Z',
  'M330 538 H530 M326 546 H536',
  'M577 548 m-13 0 a13 8 0 1 0 26 0 a13 8 0 1 0 -26 0',
  // Mug and handle
  'M176 500 H238 L234 562 Q207 570 180 562 Z',
  'M238 512 Q262 516 258 534 Q254 550 236 548',
  // Cactus and pot
  'M100 456 H180 L170 528 H110 Z',
  'M124 456 V360 Q125 336 140 336 Q155 336 156 360 V456 M124 410 Q100 410 102 386 V376 M156 400 Q178 400 177 378 V370',
  // Phone and paper
  'M664 552 L704 544 L712 580 L672 588 Z',
  'M740 538 H930 L960 590 H752 Z',
  'M770 556 L840 552 M776 566 L860 562',
  // Cat curled on the sill, radio beside it
  'M176 350 Q170 312 206 304 Q238 298 256 318 Q266 334 258 350 Z',
  'M184 316 L190 296 L200 312 M206 304 L214 288 L220 304',
  'M742 238 H794 V350 H742 Z M768 300 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0 M750 252 H786 V272 H750 Z',
  // Chair back pushed in under the desk
  'M408 760 V660 Q412 600 500 592 H710 Q800 600 806 660 V760',
  'M430 760 V668 Q436 618 510 612 H700 Q780 618 786 668 V760',
]

/** Soft colour fills that wash in once the lines are down. */
const WASH = [
  ['M121 24 H864 V365 H121 Z', 'var(--sketch-sky)'],
  ['M266 294 H576 V446 H266 Z', 'var(--sketch-screen)'],
  ['M52 504 H951 L1007 607 H2 Z', 'var(--sketch-wood)'],
  ['M592 298 H726 V538 H592 Z', 'var(--sketch-case)'],
  ['M740 538 H930 L960 590 H752 Z', 'var(--sketch-paper)'],
  ['M100 456 H180 L170 528 H110 Z', 'var(--sketch-pot)'],
  ['M124 456 V360 Q125 336 140 336 Q155 336 156 360 V456 Z', 'var(--sketch-cactus)'],
  ['M176 350 Q170 312 206 304 Q238 298 256 318 Q266 334 258 350 Z', 'var(--sketch-cat)'],
]

export default function DeskSketch() {
  return (
    <>
      <Sketch />
      {/* Bridges the sketch and the 3D desk: the sketch fades out under it, the desk fades in after it, so the two never overlap. */}
      <div className="desk-hello" aria-hidden="true">
        <p>
          pull up a chair<span>.</span>
          <svg viewBox="0 0 300 16" preserveAspectRatio="none">
            <path d="M4 10 C70 4 150 14 296 6" pathLength="1" />
          </svg>
        </p>
      </div>
    </>
  )
}

function Sketch() {
  return (
    <div className="desk-sketch" aria-hidden="true">
      <svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid meet">
        <g className="sketch-wash">
          {WASH.map(([d, fill], i) => (
            <path key={i} d={d} fill={fill} style={{ '--i': i }} />
          ))}
        </g>
        <g className="sketch-ink">
          {STROKES.map((d, i) => (
            <path key={i} d={d} pathLength="1" style={{ '--i': i }} />
          ))}
          <path className="sketch-steam" d="M200 488 C186 470 216 456 202 436 C192 422 210 412 206 398" pathLength="1" />
          <path className="sketch-caret" d="M282 312 H306" />
        </g>
      </svg>
    </div>
  )
}
