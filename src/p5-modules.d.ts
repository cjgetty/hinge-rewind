declare module 'p5/core' {
  export { default } from 'p5'
}

declare module 'p5/color' {
  export default function register(p5: typeof import('p5').default): void
}

declare module 'p5/math' {
  export default function register(p5: typeof import('p5').default): void
}

declare module 'p5/shape' {
  export default function register(p5: typeof import('p5').default): void
}

declare module 'p5/accessibility' {
  export default function register(p5: typeof import('p5').default): void
}
