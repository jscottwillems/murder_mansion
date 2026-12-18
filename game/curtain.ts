// The room is swapped only while the two halves overlap. The nameplate stays
// visible until the scene has been painted, even on a slow first visit.
import './curtain.css'
const screen = document.createElement('div')
screen.id = 'curtain'
screen.hidden = true
screen.setAttribute('role', 'status')
screen.innerHTML = `<div class="velvet left"></div><div class="velvet right"></div>
  <div class="placard"><div class="seal">R</div>
  <div class="kicker">Rookwood Hall</div><h2></h2><div class="stitch"></div>
  <div class="loading">Entering the room</div></div>`
document.body.append(screen)

const delay = (n: number) => new Promise<void>((resolve) => setTimeout(resolve, n))
const paint = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
export let travelling = false
export async function changeScene(
  name: string,
  motion: boolean,
  prepare: () => Promise<void>,
  swap: () => void,
  rustle: () => void,
) {
  if (travelling) return
  travelling = true
  screen.querySelector('h2')!.textContent = name
  screen.hidden = false
  screen.className = motion ? '' : 'fade'
  const loading = screen.querySelector<HTMLElement>('.loading')!
  loading.textContent = 'Entering the room'
  const work = prepare().then(
    () => true,
    () => false,
  )
  try {
    if (motion) rustle()
    const sides = [...screen.querySelectorAll('.velvet')]
    const slide = (open: boolean) =>
      Promise.all(
        sides.map((side, i) => {
          const part = { transform: 'translateX(' + (i === 0 ? '-' : '') + '105%) scaleX(.64)' }
          const join = { transform: 'translateX(0%) scaleX(1)' }
          return side.animate(open ? [join, part] : [part, join], {
            duration: motion ? (open ? 680 : 480) : 0,
            easing: open ? 'cubic-bezier(.68,0,.24,1)' : 'cubic-bezier(.48,.04,.18,1)',
            fill: 'both',
          }).finished
        }),
      )
    await slide(false)
    screen.classList.add('shut')
    const [ready] = await Promise.all([work, delay(motion ? 520 : 80)])
    if (!ready) {
      loading.textContent = 'Some room details are unavailable'
      screen.classList.add('failed')
      await delay(1000)
    }
    swap()
    await paint()
    await paint()
    screen.classList.remove('shut', 'failed')
    if (motion) rustle()
    await slide(true)
  } finally {
    screen.hidden = true
    screen.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
    travelling = false
  }
}
