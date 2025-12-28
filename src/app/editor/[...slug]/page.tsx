import fs from 'fs/promises'
import path from 'path'
import { notFound } from 'next/navigation'
import { docs } from '#site/content'
import { MdxEditor } from '@/components/mdx-editor'

interface EditorPageProps {
  params: Promise<{
    slug: string[]
  }> 
}

export default async function EditorPage({ params }: EditorPageProps) {
  if (process.env.NODE_ENV !== 'development') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-10 text-center">
        <h1 className="text-4xl font-bold mb-4">禁止访问</h1>
        <p className="text-muted-foreground">编辑器功能仅在本地开发环境中可用。</p>
        <a href="/" className="mt-6 text-primary underline">返回首页</a>
      </div>
    )
  }

  const { slug } = await params
  const slugPath = slug.join('/')
  
  console.log('[Editor] Searching for:', slugPath)

  // 1. 寻找匹配的文档
  // 匹配策略：slugAsParams (美化路径) OR slug (原始路径) OR 模糊匹配
  let targetDoc = docs.find((d) => d.slugAsParams === slugPath) || 
                  docs.find(d => d.slug === slugPath) ||
                  docs.find(d => d.slug.replace(/\/index$/, '') === slugPath)

  if (!targetDoc) {
    console.error('[Editor] Document not found in Velite index for:', slugPath)
    notFound()
  }

  // 2. 还原物理文件路径
  // 逻辑：优先查找 ${slug}.mdx，其次查找 ${slug}/index.mdx
  const relativePathBase = targetDoc.slug
  const contentDir = path.join(process.cwd(), 'content')
  
  let finalPath = ''
  const candidates = [
    `${relativePathBase}.mdx`,
    `${relativePathBase}/index.mdx`,
    `${relativePathBase}.md`,
    `${relativePathBase}/index.md`
  ]

  for (const candidate of candidates) {
    const fullPath = path.join(contentDir, candidate)
    try {
      await fs.access(fullPath)
      finalPath = fullPath
      break
    } catch {}
  }

  if (!finalPath) {
    console.error('[Editor] Physical file not found for slug:', relativePathBase)
    notFound()
  }

  // 3. 读取内容并渲染
  const rawContent = await fs.readFile(finalPath, 'utf-8')
  
  // 计算相对于 content 目录的相对路径，用于保存操作
  const relativeFilePath = path.relative(contentDir, finalPath).replace(/\\/g, '/')

  // 4. 智能返回逻辑：返回到创作中心的对应书籍/章节列表
  // 使用 targetDoc.slug (原始路径，如 calculus/01-intro) 而不是 slugPath (美化路径)
  const pathParts = targetDoc.slug.split('/')
  let studioBackLink = '/studio'
  if (pathParts.length >= 2) {
    // 如果是章节内文章或章节本身
    studioBackLink = `/studio?book=${pathParts[0]}&chapter=${pathParts[1]}`
  } else if (pathParts.length === 1) {
    // 如果是书籍主页
    studioBackLink = `/studio?book=${pathParts[0]}`
  }

  return (
    <MdxEditor 
      filePath={relativeFilePath} 
      initialContent={rawContent}
      backLink={studioBackLink}
      title={targetDoc.title}
    />
  )
}
