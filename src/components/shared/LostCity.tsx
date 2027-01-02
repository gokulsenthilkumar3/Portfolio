/** "404" as three dark buildings, with the tile from the game waiting below. Only decoration. */
const DIGITS = [
  ['X..X', 'X..X', 'X..X', 'XXXX', '...X', '...X', '...X'],
  ['XXXX', 'X..X', 'X..X', 'X..X', 'X..X', 'X..X', 'XXXX'],
  ['X..X', 'X..X', 'X..X', 'XXXX', '...X', '...X', '...X'],
]
const CELL = 22
const LIT = new Set([3, 9, 14, 20, 26, 31, 37])

export function LostCity() {
  let count = 0
  return (
    <svg className="lost__art" viewBox="0 36 420 180" aria-hidden="true">
      {[[6, 92], [54, 60], [118, 118], [182, 74], [246, 104], [300, 66], [362, 96]].map(([x, height]) => <rect key={x} className="lost__far" x={x} y={214 - height} width="46" height={height} />)}
      {DIGITS.map((rows, digit) => rows.map((row, y) => [...row].map((mark, x) => {
        if (mark !== 'X') return null
        const index = count++
        const left = 40 + digit * 122 + x * CELL, top = 60 + y * CELL
        return (
          <g key={`${digit}-${y}-${x}`}>
            <rect className="lost__wall" x={left} y={top} width={CELL + 0.5} height={CELL + 0.5} />
            <rect className={LIT.has(index) ? 'lost__window lost__window--lit' : 'lost__window'} style={{ animationDelay: `${index % 7 * 0.9}s` }} x={left + 7} y={top + 6} width="8" height="10" />
          </g>
        )
      })))}
      <path className="lost__ground" d="M0 214.5H420" />
      <g className="lost__tile">
        <rect x="6" y="184" width="30" height="30" />
        <text x="18.5" y="207">G</text><circle cx="30" cy="207" r="2.2" />
      </g>
    </svg>
  )
}
