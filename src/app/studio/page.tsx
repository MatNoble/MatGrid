import fs from 'fs'
import path from 'path'
import { SiteHeader } from '@/components/layout/site-header'
import { ContentDashboard } from '@/components/content-dashboard'
import { docs } from '#site/content'
import { getSiteConfig } from '@/lib/config'

function getBooksStructure() {
  const contentDir = path.join(process.cwd(), 'content')
  if (!fs.existsSync(contentDir)) return []

  try {
    return fs.readdirSync(contentDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => {
        const bookSlug = dirent.name
        const bookDocs = docs.filter(d => d.slug.startsWith(bookSlug))
        
        const bookIndex = bookDocs.find(d => d.slug === bookSlug || d.slug === `${bookSlug}/index`)
        const bookTitle = bookIndex?.title || bookSlug

        const bookPath = path.join(contentDir, bookSlug)
        const chapterDirs = fs.readdirSync(bookPath, { withFileTypes: true })
          .filter(d => d.isDirectory())
          .map(d => d.name)
        
        const chapters = chapterDirs.map(slug => {
          const chapterIndex = bookDocs.find(d => d.slug === `${bookSlug}/${slug}`)
          return {
            slug: slug,
            title: chapterIndex?.title || slug,
            description: chapterIndex?.description || "",
            cover: chapterIndex?.cover || "",
            order: chapterIndex?.order ?? 999
          }
        }).sort((a, b) => a.order - b.order)

        const rootPages = bookDocs
          .filter(d => d.slug.split('/').length === 2 && !d.slug.endsWith('index'))
          .map(d => ({
            name: d.slug.split('/')[1] + '.mdx',
            title: d.title,
            description: d.description || "",
            order: d.order
          })).sort((a, b) => a.order - b.order)

        const chapterPages: Record<string, any[]> = {}
        chapterDirs.forEach(c => {
          chapterPages[c] = bookDocs
            .filter(d => d.slug.startsWith(`${bookSlug}/${c}/`) && !d.slug.endsWith('index'))
            .map(d => ({
              name: d.slug.split('/').pop() + '.mdx',
              title: d.title,
              description: d.description || "",
              order: d.order
            })).sort((a, b) => a.order - b.order)
        })

        return {
          slug: bookSlug,
          title: bookTitle,
          description: bookIndex?.description || "",
          cover: bookIndex?.cover || "",
          chapters: chapters,
          pages: rootPages,
          chapterPages: chapterPages
        }
      })
  } catch (error) {
    return []
  }
}

export default function NewPage() {
  if (process.env.NODE_ENV !== 'development') {
    return <div className="p-10 text-center font-bold text-zinc-400">Development Environment Only</div>
  }

  const books = getBooksStructure()
  const siteConfig = getSiteConfig()

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <SiteHeader />
      <main className="container flex-1 py-10 max-w-7xl mx-auto px-4">
        <ContentDashboard books={books as any} siteConfig={siteConfig} />
      </main>
    </div>
  )
}