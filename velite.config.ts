import { defineConfig, defineCollection, s } from 'velite'
import rehypeSlug from 'rehype-slug'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

const docs = defineCollection({
  name: 'Docs',
  pattern: '**/*.{md,mdx}',
  schema: s.object({
    title: s.string().max(99),
    description: s.string().nullish(),
    cover: s.string().nullish(),
    order: s.number().default(999),
    published: s.boolean().default(true),
    slug: s.path(),
    body: s.mdx(),
    toc: s.toc(),
  }).transform(data => ({
    ...data,
    slugAsParams: data.slug.replace(/^\d+-/, '').replace(/\/\d+-/g, '/').replace(/\/index$/, ''),
    permalink: `/${data.slug.replace(/^\d+-/, '').replace(/\/\d+-/g, '/').replace(/\/index$/, '')}`
  }))
})

export default defineConfig({
  root: 'content',
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    clean: true,
  },
  mdx: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [
      rehypeKatex,
      rehypeSlug,
      [rehypePrettyCode, { theme: 'github-dark' }],
      [rehypeAutolinkHeadings, { behavior: 'wrap' }],
    ],
  },
  collections: { docs },
})
