import { distance, rooms, type Point } from './house.ts'

export type Preferences = { music: number; effects: number; mute: boolean; motion: boolean }
export const files: Record<string, string> = {
  rain: 'rain.mp3',
  title: 'The Foggy Case.mp3',
  theme: 'Midnight in the Static.mp3',
  clock: 'ticktock-loop.wav',
  fire: 'fire.mp3',
  fountain: 'fountain.mp3',
  stove: 'fire.mp3',
  piano: 'piano.mp3',
  steps: 'footsteps.mp3',
  note: 'scribble.m4a',
  hour: 'chime.m4a',
  found: 'discovery.mp3',
  end: 'chord.mp3',
}
// Keep foreground cues about 4 dB softer without changing the room loops or score.
const effectsGain = 0.63
const oneShotGain = 0.55 * effectsGain

// Start just before each heel strike in footsteps.mp3, skipping its quiet lead-in.
const stepOffsets = [0.59, 1.22, 1.77, 2.36, 2.97, 3.51]

export class Sound {
  private ctx?: AudioContext
  private master?: GainNode
  private steps?: AudioBuffer
  private stepIndex = 0
  private loops = new Map<string, HTMLAudioElement>()
  private blocked = new Set<HTMLAudioElement>()
  onTitleBlocked?: (blocked: boolean) => void
  private oneShots = new Set<HTMLAudioElement>()
  private next = 0
  private room = -1
  private prefs: Preferences
  constructor(p: Preferences) {
    this.prefs = p
  }
  start() {
    // Retry inside the input event itself, where browsers allow audible playback.
    for (const clip of this.blocked) {
      this.blocked.delete(clip)
      if (clip.volume > 0 && !document.hidden && !this.prefs.mute) this.play(clip)
    }
    if (!this.ctx && window.AudioContext) {
      this.ctx = new AudioContext()
      this.master = this.ctx.createGain()
      this.master.connect(this.ctx.destination)
      this.update()
      void this.loadSteps(this.ctx)
    }
    if (this.ctx?.state === 'suspended') void this.ctx.resume().catch(() => {})
  }
  private async loadSteps(ctx: AudioContext) {
    try {
      const response = await fetch('./assets/audio/' + files.steps)
      this.steps = await ctx.decodeAudioData(await response.arrayBuffer())
    } catch (error) {
      console.warn('Could not load footsteps', error)
    }
  }
  private footstep() {
    const c = this.ctx
    if (!c || !this.master || !this.steps || !this.gain()) return
    const source = c.createBufferSource()
    source.buffer = this.steps
    const gain = c.createGain()
    const t = c.currentTime
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(1, t + 0.005)
    gain.gain.setValueAtTime(1, t + 0.18)
    gain.gain.linearRampToValueAtTime(0, t + 0.3)
    source.connect(gain).connect(this.master)
    source.start(t, stepOffsets[this.stepIndex], 0.3)
    this.stepIndex = (this.stepIndex + 1) % stepOffsets.length
  }
  private gain() {
    return this.prefs.mute || document.hidden ? 0 : this.prefs.effects / 100
  }
  update() {
    if (this.master) this.master.gain.value = this.gain() * effectsGain
    this.oneShots.forEach((a) => (a.volume = this.gain() * oneShotGain))
    if (this.prefs.mute || document.hidden) {
      this.onTitleBlocked?.(false)
      this.blocked.clear()
      this.loops.forEach((a) => {
        a.pause()
        a.volume = 0
      })
    }
  }
  private play(a: HTMLAudioElement) {
    const title = a === this.loops.get('title')
    void a.play().then(
      () => {
        if (title) this.onTitleBlocked?.(false)
      },
      (error) => {
        if (!a.loop || error.name === 'AbortError' || !a.volume) return
        // Never retry a denied autoplay request on every animation frame.
        this.blocked.add(a)
        if (error.name === 'NotAllowedError' && title) this.onTitleBlocked?.(true)
        else if (error.name !== 'NotAllowedError') console.warn('Could not play', a.src, error)
      },
    )
  }
  private tone(freq: number, length: number, vol: number, delay = 0, pan = 0, kind: OscillatorType = 'sine') {
    const c = this.ctx
    if (!c || !this.master || !this.gain()) return
    const t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain(),
      p = c.createStereoPanner()
    p.pan.value = pan
    o.type = kind
    o.frequency.setValueAtTime(freq, t)
    o.frequency.exponentialRampToValueAtTime(freq * 0.93, t + length)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.007)
    g.gain.exponentialRampToValueAtTime(0.0001, t + length)
    o.connect(g).connect(p).connect(this.master)
    o.start(t)
    o.stop(t + length)
  }
  rustle() {
    const c = this.ctx
    if (!c || !this.master || !this.gain()) return
    const noise = c.createBuffer(1, Math.floor(0.45 * c.sampleRate), c.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const source = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      gain = c.createGain()
    const t = c.currentTime
    source.buffer = noise
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(370, t)
    filter.frequency.linearRampToValueAtTime(1180, t + 0.18)
    filter.frequency.linearRampToValueAtTime(260, t + 0.44)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.28, t + 0.16)
    gain.gain.linearRampToValueAtTime(0, t + 0.44)
    source.connect(filter).connect(gain).connect(this.master)
    source.start()
  }
  cue(id: string) {
    if (!this.gain()) return
    if (id === 'coin') {
      this.tone(1319, 0.14, 0.13)
      this.tone(2638, 0.08, 0.04)
      this.tone(1976, 0.38, 0.11, 0.085)
      return
    }
    if (['piano', 'note', 'hour', 'found', 'end'].includes(id)) {
      const a = new Audio('./assets/audio/' + files[id])
      a.volume = this.gain() * oneShotGain
      this.oneShots.add(a)
      a.onended = a.onerror = () => this.oneShots.delete(a)
      this.play(a)
      return
    }
    const f: Record<string, number> = {
      metal: 940,
      glass: 1510,
      cloth: 140,
      wood: 108,
      stone: 290,
      paper: 370,
      door: 74,
      click: 640,
      drip: 580,
      clock: 420,
      fountain: 780,
      music: 330,
      stove: 101,
      fire: 87,
    }
    const hz = f[id] || 350
    this.tone(hz, 0.24, 0.14, 0, 0, 'triangle')
    this.tone(hz * 1.51, id === 'glass' || id === 'metal' ? 0.58 : 0.14, 0.075, 0.065)
  }
  private mix(id: string, volume: number, dt: number) {
    let a = this.loops.get(id)
    if (!a && volume > 0.001) {
      a = new Audio('./assets/audio/' + files[id])
      a.loop = true
      a.volume = 0
      this.loops.set(id, a)
    }
    if (!a) return
    a.volume += (volume - a.volume) * Math.min(1, dt * 5)
    if (volume === 0 && a.volume < 0.002) {
      a.pause()
      a.volume = 0
      if (this.blocked.delete(a) && id === 'title') this.onTitleBlocked?.(false)
    } else if (a.paused && volume > 0 && !this.blocked.has(a)) this.play(a)
  }
  tick(room: number, player: Point, footfall: boolean, dt: number) {
    if (document.hidden || this.prefs.mute) return
    const music = this.prefs.music / 100
    const title = room === -1 ? music * 0.34 : 0
    if (!this.ctx) {
      this.mix('title', title, dt)
      return
    }
    if (footfall) this.footstep()
    const active = rooms[room],
      gain = this.gain()
    const levels: Record<string, number> = {
      title,
      rain: gain * (room === 2 ? 0.24 : 0.095),
      theme: room === -1 ? 0 : music * (room === 5 ? 0.09 : 0.34),
    }
    if (room !== this.room) {
      this.room = room
      this.next = 0
    }
    for (const p of active?.items ?? []) {
      const strength = gain * Math.max(0.14, 1 - distance(p, player) / 850)
      if (['clock', 'fire', 'stove', 'fountain'].includes(p.sound)) {
        levels[p.sound] = strength * ({ clock: 0.32, fire: 0.45, stove: 0.23, fountain: 0.66 }[p.sound] ?? 0)
      }
      if (this.ctx.currentTime < this.next) continue
      const pan = Math.min(0.8, Math.max(-0.8, (p.x - player.x) / 650))
      if (p.sound === 'drip') {
        this.tone(810, 0.25, 0.1 * strength, 0, pan)
        this.tone(1140, 0.32, 0.07 * strength, 0.04, pan)
        this.next = this.ctx.currentTime + 2 + Math.random() * 2
      }
      if (p.sound === 'music') {
        ;[294, 349, 440, 523, 466, 440, 349, 330].forEach((f, i) =>
          this.tone(f, 0.57, 0.047 * strength, i * 0.38, pan, 'triangle'),
        )
        this.next = this.ctx.currentTime + 6
      }
    }
    for (const id of new Set([...this.loops.keys(), ...Object.keys(levels)]))
      this.mix(id, levels[id] || 0, dt)
  }
}
