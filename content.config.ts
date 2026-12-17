import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    work: defineCollection({
      type: 'page',
      source: 'work/*.md',
      schema: z.object({
        // title and description come built in
        category: z.string(),
        year: z.number(),
        cover: z.string(),
        coverAlt: z.string().optional(),
        order: z.number().default(99),
        role: z.string().optional(),
        client: z.string().optional(),
        link: z.string().optional(),
      }),
    }),
  },
})
