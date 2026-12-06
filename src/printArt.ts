import p5 from 'p5/core'
import accessibility from 'p5/accessibility'
import color from 'p5/color'
import math from 'p5/math'
import shape from 'p5/shape'

accessibility(p5)
color(p5)
math(p5)
shape(p5)

export type PrintStyle = 'Orbit' | 'Halftone' | 'Ticket'
export type PrintArtwork = {
  draw: (style: PrintStyle, seed: number) => void
  dispose: () => void
}

export function createPrintArtwork(
  initialStyle: PrintStyle,
  initialSeed: number,
  onDraw: (canvas: HTMLCanvasElement, style: PrintStyle, seed: number) => void,
): PrintArtwork {
  const size = 720
  const canvas = document.createElement('canvas')
  const mount = document.createElement('div')
  let style = initialStyle
  let seed = initialSeed
  let ready = false

  const sketch = new p5((p) => {
    p.setup = () => {
      p.pixelDensity(1)
      p.createCanvas(size, size, canvas)
      p.noLoop()
      ready = true
    }

    p.draw = () => {
      p.randomSeed(seed)
      const palette = {
        Orbit: ['#332042', '#b389c2', '#e8efaa'],
        Halftone: ['#422b51', '#efbfda', '#fac58e'],
        Ticket: ['#223845', '#91bdbe', '#e8efaa'],
      }[style]
      p.background(palette[0])
      p.noFill()
      p.push()

      if (style === 'Orbit') {
        p.translate(p.random(580, 740), p.random(552, 655))
        p.rotate(p.random(-0.85, -0.25))
        p.stroke(palette[1])
        p.strokeWeight(2)
        for (let index = 0; index < 13; index++) {
          p.ellipse(0, 0, 92 + index * 32, 38 + index * 18)
        }
        p.noStroke()
        p.fill(palette[2])
        for (let index = 0; index < 12; index++) {
          const angle = p.random(0, p.TWO_PI)
          const radius = p.random(45, 240)
          p.circle(p.cos(angle) * radius, p.sin(angle) * radius * 0.55, p.random(3, 10))
        }
      }

      if (style === 'Halftone') {
        const origin = p.random(510, 690)
        p.noStroke()
        for (let row = 0; row < 15; row++) {
          for (let column = 0; column < 28; column++) {
            const x = 70 + column * 24
            const y = 398 + row * 23
            const d = p.dist(x, y, origin, 590)
            const diameter = p.map(d, 0, 420, 20, 1, true)
            const ink = p.color(row % 4 === 1 ? palette[2] : palette[1])
            ink.setAlpha(p.map(d, 0, 430, 214, 18, true))
            p.fill(ink)
            p.circle(x, y, diameter * p.random(0.7, 1.15))
          }
        }
      }

      if (style === 'Ticket') {
        p.translate(p.random(527, 641), p.random(551, 642))
        p.rotate(p.random(-0.36, 0.36))
        p.stroke(palette[1])
        p.strokeWeight(2)
        p.rectMode(p.CENTER)
        for (let ring = 0; ring < 5; ring++) {
          p.rect(0, 0, 171 + ring * 44, 89 + ring * 29, 12)
        }
        p.noStroke()
        p.fill(palette[2])
        for (let mark = -4; mark <= 4; mark++) p.circle(mark * 11, 0, 3.5)
      }

      p.pop()
      onDraw(canvas, style, seed)
    }
  }, mount)

  return {
    draw(nextStyle, nextSeed) {
      style = nextStyle
      seed = nextSeed
      if (ready) void sketch.redraw()
    },
    dispose() {
      void sketch.remove()
    },
  }
}

export type ActivityArtwork = {
  draw: (counts: readonly number[], selected: number) => void
  dispose: () => void
}

export function createActivityArtwork(
  display: HTMLCanvasElement,
  initialCounts: readonly number[],
  initialSelected: number,
  onDraw: () => void,
): ActivityArtwork {
  const canvas = document.createElement('canvas')
  const mount = document.createElement('div')
  let counts = initialCounts
  let selected = initialSelected
  let ready = false

  const sketch = new p5((p) => {
    p.setup = () => {
      p.pixelDensity(1)
      p.createCanvas(display.width, display.height, canvas)
      p.noLoop()
      ready = true
    }

    p.draw = () => {
      p.randomSeed(29)
      p.clear()
      p.noStroke()

      const lane = p.width / 7
      counts.forEach((count, day) => {
        const center = lane * (day + 0.5)
        const marks = Math.min(count, 44)
        p.fill(day === selected ? '#bd8cc66b' : '#bd8cc62c')
        p.rect(day * lane + 1, p.height * 0.12, lane - 2, p.height * 0.78, 28)

        p.fill(day === selected ? '#f0f5b4a0' : '#dac0e28a')
        for (let index = 0; index < marks; index++) {
          const x = center + p.random(-lane * 0.36, lane * 0.36)
          const y = p.height * (0.21 + index / Math.max(1, marks) * 0.64) + p.random(-17, 17)
          p.push()
          p.translate(x, y)
          p.rotate(-0.34 + p.random(-0.24, 0.24))
          p.ellipse(0, 0, p.random(5, 12), p.random(22, 64))
          p.pop()
        }
      })

      const surface = display.getContext('2d')
      surface?.clearRect(0, 0, display.width, display.height)
      surface?.drawImage(canvas, 0, 0)
      onDraw()
    }
  }, mount)

  return {
    draw(nextCounts, day) {
      counts = nextCounts
      selected = day
      if (ready) void sketch.redraw()
    },
    dispose() {
      void sketch.remove()
    },
  }
}
