import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [{
    name: 'local-recap-content-policy',
    apply: 'build',
    transformIndexHtml() {
      const policy = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
      ].join('; ')
      return [{
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      }]
    },
  }],
  optimizeDeps: {
    include: ['@observablehq/plot', 'three', 'p5/core', 'p5/accessibility', 'p5/color', 'p5/math', 'p5/shape'],
  },
})
