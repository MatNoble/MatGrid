import Link from "next/link"
import { getSiteConfig } from "@/lib/config"
import { docs } from "#site/content"
import { SiteHeader } from "@/components/layout/site-header"
import { cn } from "@/lib/utils"
import { Icons } from "@/components/icons"
import { ParticleBackground } from "@/components/particle-background"

export default function Home() {
  const siteConfig = getSiteConfig()

  // 扩充后的开源高质量抽象背景图库
  const fallbackCovers = [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1557683311-eac922347aa1?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1618556450991-2f1af64e8191?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1617791160536-598cf32026fb?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1627163439134-7a8c47e08238?q=80&w=800&auto=format&fit=crop",
  ]

  const dayOffset = new Date().getDate()

  const sizeMap = {
    small: "text-4xl",
    medium: "text-5xl",
    large: "text-6xl",
    huge: "text-7xl md:text-8xl",
  }

  const titleSize = sizeMap[siteConfig.ui?.heroTitleSize as keyof typeof sizeMap] || sizeMap.large

  const books = Array.from(new Set(docs.map(doc => doc.slug.split('/')[0])))
    .map((bookSlug, index) => {
      const bookDocs = docs
        .filter(doc => doc.slug.startsWith(bookSlug))
        .sort((a, b) => a.slug.localeCompare(b.slug))
      
      const indexPage = docs.find(doc => doc.slug === bookSlug || doc.slug === `${bookSlug}/index`)
      const firstPage = indexPage || bookDocs[0]
      
      const title = indexPage?.title || formatBookTitle(bookSlug)
      const description = indexPage?.description || `Explore the concepts of ${title}.`
      const coverIndex = (index + dayOffset) % fallbackCovers.length
      const cover = indexPage?.cover || fallbackCovers[coverIndex]
      
      return {
        slug: bookSlug,
        title: title,
        href: firstPage ? firstPage.permalink : '#',
        description: description,
        cover: cover,
        count: bookDocs.filter(d => d !== indexPage).length
      }
    })

  return (
    <div className="flex min-h-screen flex-col relative">
      <div className="relative z-10 flex flex-col flex-1">
        <SiteHeader />
        
        <main className="flex-1">
          {/* Hero Section - 优化垂直节奏：减小顶部留白，让标题更具冲击力 */}
          <section className="pt-16 pb-10 md:pt-20 md:pb-12 lg:pt-32 lg:pb-16 text-center mx-auto px-4 max-w-[64rem] flex flex-col items-center gap-6">
            <h1 className={cn(
              "font-black tracking-tighter leading-[1.1] text-zinc-900 dark:text-white",
              titleSize
            )}>
              {siteConfig.title}
            </h1>
            <p className="max-w-[38rem] leading-normal text-zinc-500 dark:text-zinc-400 sm:text-xl font-medium antialiased">
              {siteConfig.description}
            </p>
          </section>

          <section className="container pb-32 max-w-6xl mx-auto px-6">
            <div className="mx-auto grid justify-center gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <Link 
                  key={book.slug} 
                  href={book.href} 
                  className="group relative flex flex-col overflow-hidden rounded-[2.5rem] border bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm shadow-sm transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 hover:border-primary/20"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <img 
                      src={book.cover} 
                      alt={book.title}
                      className="h-full w-full object-cover transition-all duration-700 group-hover:scale-110 dark:brightness-[0.8] dark:contrast-[1.1]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-white/90 dark:from-zinc-900/90 via-white/20 dark:via-zinc-900/20 to-transparent" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-8 pt-2">
                    <div className="space-y-3">
                      <h3 className="font-black text-2xl tracking-tighter group-hover:text-primary transition-colors">{book.title}</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed font-medium">{book.description}</p>
                    </div>
                    
                    <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 mt-6 pt-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Sections</span>
                        <span className="text-sm font-bold">{book.count}</span>
                      </div>
                      <div className="h-10 w-10 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center transition-transform duration-300 group-hover:rotate-[-45deg]">
                        <Icons.arrowRight className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

function formatBookTitle(slug: string) {
  return slug
    .replace(/^\d+-/, '')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}