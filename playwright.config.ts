import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4181'

export default defineConfig({
  testDir: './tests',
  use: { baseURL, reducedMotion: 'reduce' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4181 --strictPort',
    url: baseURL,
  },
})
