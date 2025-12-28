import { docs } from '#site/content'
import { Sidebar } from '@/components/layout/sidebar'
import { SiteHeader } from '@/components/layout/site-header'
import { buildTree } from '@/lib/tree'

interface DocLayoutProps {
  children: React.ReactNode
  params: Promise<{
    slug: string[]
  }>
}

export default async function Layout({ children, params }: DocLayoutProps) {
  const { slug } = await params;
  
  // 1. 获取当前书籍的标识 (URL 的第一段)
  const bookSlug = slug[0]
  
  // 2. 严格过滤文档：只保留属于当前书籍的页面
  // 我们根据 slug 的第一部分来判断，这对应 content/ 下的文件夹名
  const bookDocs = docs.filter(doc => doc.slug.split('/')[0] === bookSlug)
  
  // 3. 构建该书的完整树形结构
  const fullTree = buildTree(bookDocs)
  
  // 4. 提取侧边栏内容
  const sidebarItems = fullTree.length > 0 ? fullTree[0].items : []
  
  // 5. 获取书籍标题 (优先查找 index.mdx)
  // 尝试匹配 "slug" 或 "slug/index"
  const indexDoc = docs.find(d => d.slug === bookSlug || d.slug === `${bookSlug}/index`)
  const bookTitle = indexDoc?.title || fullTree[0]?.title || bookSlug

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="container flex-1 items-start md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
        <aside className="fixed top-14 z-30 -ml-2 hidden h-[calc(100vh-3.5rem)] w-full shrink-0 overflow-y-auto border-r md:sticky md:block">
           <div className="py-6 px-2">
              <h2 className="mb-4 px-2 text-lg font-bold tracking-tight text-primary">
                 {bookTitle}
              </h2>
              <Sidebar items={sidebarItems} />
           </div>
        </aside>
        <main className="relative py-6 lg:gap-10 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
