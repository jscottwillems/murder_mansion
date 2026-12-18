import { time, type Run } from './case.ts'
import { dawn } from './night.ts'

const hourMarks = Array.from({ length: 12 }, (_, i) =>
  i % 3 ? `<path transform="rotate(${i * 30})" d="M0 -37 2 -33 0 -28 -2 -33Z"/>` : '',
).join('')

export function clock(s: Run, previous = s.elapsed) {
  const left = dawn - s.elapsed
  const hours = Math.floor(left / 60)
  const minutes = left % 60
  const remaining = [hours && hours + 'h', minutes && minutes + 'm'].filter(Boolean).join(' ')
  const hand = (scale: number) =>
    `style="--from:${previous * scale}deg;transform:rotate(${s.elapsed * scale}deg)"`

  return `<div class="clock${left <= 60 ? ' warn' : ''}${previous < s.elapsed ? ' advancing' : ''}" role="timer" aria-label="${time(s)}, ${hours} hours and ${minutes} minutes until dawn">
    <svg viewBox="-54 -54 108 108" aria-hidden="true">
      <circle r="47" fill="#08161d" stroke="#343a3b" stroke-width="8"/>
      <circle class="remaining" r="47" fill="none" stroke="currentColor" stroke-width="6"
        transform="rotate(-90)" pathLength="${dawn}" stroke-dasharray="${dawn}"
        stroke-dashoffset="${-s.elapsed}" style="--start:${-previous}"/>
      <circle r="40" fill="none" stroke="#dbc292" stroke-width="3" pathLength="60" stroke-dasharray=".28 .72"/>
      <g fill="#f1d7a4" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="bold">
        ${hourMarks}
        <text y="-24">XII</text><text x="30" y="5">III</text>
        <text y="35">VI</text><text x="-30" y="5">IX</text>
      </g>
      <path fill="#bf9258" d="M-1 9a7 7 0 1 0 8 8 7 7 0 0 1-8-8M4 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
      <path class="hand" ${hand(0.5)} fill="#ffc66f" d="M0 -25 5 -14 2 -9 2 6 -2 6 -2 -9 -5 -14Z"/>
      <path class="hand" ${hand(6)} fill="#fff6d9" stroke="#08161d" stroke-width="1" d="M0 -39 2.5 -24 2 9 -2 9 -2.5 -24Z"/>
      <circle r="4.5" fill="#942a31" stroke="#ffdfa0" stroke-width="2"/>
    </svg>
    <time>${time(s)}</time><small>${left ? remaining + ' left' : 'Dawn'}</small>
  </div>`
}
