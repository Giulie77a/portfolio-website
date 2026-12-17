import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cvFile = fileURLToPath(new URL('./public/cv.pdf', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  future: { compatibilityVersion: 4 },
  modules: ['@nuxt/content'],
  css: [
    '@fontsource-variable/anybody/wdth.css',
    '@fontsource-variable/instrument-sans/index.css',
    '~/assets/css/main.css',
  ],
  // The CV buttons only show when the file is there
  runtimeConfig: { public: { hasCv: existsSync(cvFile) } },
  watch: [cvFile],
  content: {
    // Uses the SQLite built into Node 22.13+, so there is nothing native to compile
    experimental: { sqliteConnector: 'native' },
  },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      script: [
        {
          // Restore the visitor's colour before first paint
          innerHTML:
            "try{var f=localStorage.getItem('flavour');if(f)document.documentElement.dataset.flavour=f}catch(e){}",
          tagPosition: 'head',
        },
      ],
    },
  },
  nitro: { prerender: { crawlLinks: true, routes: ['/', '/work', '/about'] } },
})
