# Giulietta Motolese, portfolio

Built with [Nuxt](https://nuxt.com), [Nuxt Content](https://content.nuxt.com), [GSAP](https://gsap.com) and [Lenis](https://lenis.darkroom.engineering). Needs Node 22.13 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # static site in .output/public
```

## Add a project

1. Copy `templates/project.md` to `content/work/project-name.md`. The filename becomes the URL: `/work/project-name`.
2. Put the images in `public/work/project-name/`. Covers are cropped to 4:5 in the grid.
3. Fill in the details at the top of the file and write the case study below.

The "Nothing here yet" panel disappears once there is one project. The homepage shows the first six, sorted by `order`.

## Add your CV

Save it as `public/cv.pdf`. A "Download my CV" button then appears on the About page and in the footer. Without the file, the buttons stay hidden. To update it, replace the file.

## Change things

| What | Where |
| --- | --- |
| Name, email, social links | `app/utils/site.ts` |
| Homepage text and stickers | `app/pages/index.vue`, `app/components/HomeHero.vue` |
| About text (the slider bio) | `app/components/BioSlider.vue` |
| "Things I stand by" | `app/pages/about.vue` |
| Process steps | `app/components/UserFlow.vue` |
| Colours | `app/assets/css/main.css` and `app/composables/useLook.ts` |

## About the pinned versions

`nuxt`, `@nuxt/content` and `vite` are pinned to versions that work together on Node 24.11. Nuxt 4.6 and later need Node 24.15. After updating Node, you can move all three to their latest versions and remove `overrides` from `package.json`.
