// The room is swapped only while the two halves overlap. The nameplate stays
// visible until the scene has been painted, even on a slow first visit.
import './curtain.css'
import clouds from './clouds.webp'
import skyMask from './sky-mask.webp'
import crows from './crows.png'
import key from './key.svg'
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
function slide(container: Element, open: boolean, motion: boolean) {
  return Promise.all(
    [...container.querySelectorAll('.velvet')].map((side, i) => {
      const part = { transform: 'translateX(' + (i === 0 ? '-' : '') + '105%) scaleX(.64)' }
      const join = { transform: 'translateX(0%) scaleX(1)' }
      return side.animate(open ? [join, part] : [part, join], {
        duration: motion ? (open ? 680 : 480) : 0,
        easing: open ? 'cubic-bezier(.68,0,.24,1)' : 'cubic-bezier(.48,.04,.18,1)',
        fill: 'both',
      }).finished
    }),
  )
}

export async function openTitle(app: HTMLElement, motion: boolean) {
  const opening = document.getElementById('opening')!
  opening.classList.toggle('still', !motion)
  try {
    const images = ['./assets/rookwood.webp', './assets/velvet.webp', key]
    if (motion) images.push(clouds, skyMask, crows)
    const fonts = ['600 32px "Bodoni Moda"', '400 20px "Bodoni Moda"', '600 16px Cinzel', '600 16px "Source Sans 3"']
    const ready = Promise.allSettled([
      ...images.map(async (src) => {
        const image = new Image()
        image.src = src
        await image.decode()
      }),
      ...fonts.map((font) => document.fonts.load(font)),
    ])
    // A stalled asset mustn't lock the player out. Give cached loads a brief beat.
    await Promise.all([Promise.race([ready, delay(8000)]), delay(motion ? Math.max(0, 420 - performance.now()) : 0)])
    await paint()
    await paint()
    if (motion) {
      opening.classList.add('reveal')
      await slide(opening, true, true)
    }
  } finally {
    opening.remove()
    app.inert = false
  }
}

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
    await slide(screen, false, motion)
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
    await slide(screen, true, motion)
  } finally {
    screen.hidden = true
    screen.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
    travelling = false
  }
}
