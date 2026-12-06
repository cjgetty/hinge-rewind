import { defineConfig } from 'vite'

export default defineConfig({
  optimizeDeps: {
    include: ['three', 'p5/core', 'p5/accessibility', 'p5/color', 'p5/math', 'p5/shape'],
  },
})
