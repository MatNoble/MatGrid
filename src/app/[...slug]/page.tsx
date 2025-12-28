import { notFound } from 'next/navigation'
import Link from 'next/link'
import { docs } from '#site/content'
import { MDXContent } from '@/components/mdx/mdx-components'
import { getSiteConfig } from "@/lib/config"
import { Icons } from '@/components/icons'
import { ZenModeToggle } from '@/components/mdx/zen-mode'
import '@/styles/mdx.css'

interface PageProps {
  params: Promise<{
    slug: string[]
  }>
}

async function getDoc(slug: string[]) {
  const slugPath = slug.join('/')
  return docs.find((doc) => doc.slugAsParams === slugPath)
}

export async function generateMetadata(props: PageProps) {
  const params = await props.params
  const doc = await getDoc(params.slug)
  const siteConfig = getSiteConfig()
  
  if (!doc) return {}

  const url = `${process.env.NEXT_PUBLIC_APP_URL || ""}${doc.permalink}`

  return {
    title: doc.title,
    description: doc.description || siteConfig.description,
    openGraph: {
      title: doc.title,
      description: doc.description || siteConfig.description,
      type: "article",
      url: url,
      images: [
        {
          url: doc.cover || "/og-image.png",
          width: 1200,
          height: 630,
          alt: doc.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.title,
      description: doc.description || siteConfig.description,
      images: [doc.cover || "/og-image.png"],
    },
  }
}

export async function generateStaticParams() {
  return docs.map((doc) => ({
    slug: doc.slugAsParams.split('/'),
  }))
}

export default async function DocPage(props: PageProps) {
  const params = await props.params;
  const doc = await getDoc(params.slug)
  const siteConfig = getSiteConfig()

  if (!doc) {
    notFound()
  }

  // 生成 JSON-LD (GEO 优化的核心：为 AI 提供结构化上下文)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": doc.title,
    "description": doc.description || siteConfig.description,
    "image": doc.cover || "",
    "author": {
      "@type": "Person",
      "name": siteConfig.author,
    },
    "publisher": {
      "@type": "Organization",
      "name": siteConfig.title,
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${process.env.NEXT_PUBLIC_APP_URL || ""}${doc.permalink}`,
    },
    "datePublished": new Date().toISOString(), 
  }

  return (
    <article className="prose prose-zinc dark:prose-invert max-w-none relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex items-start justify-between gap-4 mb-8">
        <div className="flex-1">
          <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl mt-0 mb-2">
            {doc.title}
          </h1>
          {doc.description && (
            <p className="text-xl text-muted-foreground m-0">{doc.description}</p>
          )}
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          <ZenModeToggle />
          <div className="flex items-center gap-2 zen-mode-hidden">
            {process.env.NODE_ENV === 'development' && (
              <Link 
                href={`/editor/${doc.slugAsParams}`}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-muted-foreground border rounded-full hover:bg-primary hover:text-primary-foreground transition-all shadow-sm"
                title="编辑此页"
              >
                <Icons.settings className="w-3.5 h-3.5" />
                <span>编辑</span>
              </Link>
            )}
          </div>
        </div>
      </div>
      <hr className="my-6 zen-mode-hidden" />
      <MDXContent code={doc.body} />
    </article>
  )
}
