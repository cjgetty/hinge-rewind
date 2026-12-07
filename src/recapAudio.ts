export type RecapCue = 'flip' | 'stamp' | 'remix'

const durations: Record<RecapCue, number> = { flip: 0.16, stamp: 0.17, remix: 0.26 }

function makeBuffer(context: AudioContext, cue: RecapCue) {
  const duration = durations[cue]
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
  const samples = buffer.getChannelData(0)
  let seed = 42
  let smoothed = 0

  for (let frame = 0; frame < samples.length; frame += 1) {
    const time = frame / context.sampleRate
    const progress = time / duration
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const noise = seed / 2_147_483_648 - 1
    smoothed += (noise - smoothed) * 0.14
    const paper = noise - smoothed
    const edge = Math.min(1, frame / 64) * Math.min(1, (samples.length - frame) / 128)

    if (cue === 'flip') {
      samples[frame] = paper * Math.sin(Math.PI * progress) ** 2 * edge * 0.17
    } else if (cue === 'stamp') {
      const thud = Math.sin(2 * Math.PI * (115 * time - 170 * time * time))
      samples[frame] = (thud * 0.24 + smoothed * 0.32) * Math.exp(-time * 28) * edge
    } else {
      const roller = 0.55 + 0.45 * Math.sin(2 * Math.PI * 35 * time)
      samples[frame] = (smoothed * 0.32 + paper * 0.075) * roller * Math.sin(Math.PI * progress) * edge
    }
  }
  return buffer
}

export function createRecapAudio() {
  if (typeof AudioContext === 'undefined') return null
  const context = new AudioContext()
  const buffers = new Map<RecapCue, AudioBuffer>()
  let lastPlayed = -Infinity

  function start(cue: RecapCue) {
    if (context.state !== 'running' || context.currentTime - lastPlayed < 0.07) return
    lastPlayed = context.currentTime
    let buffer = buffers.get(cue)
    if (!buffer) {
      buffer = makeBuffer(context, cue)
      buffers.set(cue, buffer)
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    source.addEventListener('ended', () => source.disconnect(), { once: true })
    source.start()
  }

  return {
    play(cue: RecapCue) {
      if (context.state === 'running') start(cue)
      else if (context.state !== 'closed') void context.resume().then(() => start(cue)).catch(() => {})
    },
    dispose() {
      if (context.state !== 'closed') void context.close().catch(() => {})
    },
  }
}
