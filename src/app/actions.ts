'use server'

import fs from 'fs/promises'
import path from 'path'
import { redirect } from 'next/navigation'
import yaml from 'js-yaml'
import { revalidatePath } from 'next/cache'
import matter from 'gray-matter'

// 辅助：生成 index.mdx 内容
function generateIndexContent(title: string, description: string, order: number = 0, cover: string = "") {
  return `---
title: ${title}
description: ${description || ''}
cover: ${cover || ''}
order: ${order}
---

# ${title}

${description || '暂无简介...'}
`
}

// 1. 创建书籍 (创建文件夹 + index.mdx)
export async function createBook(formData: FormData) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const description = formData.get('description') as string
  const cover = formData.get('cover') as string
  const order = parseInt(formData.get('order') as string || '0')

  if (!title || !slug) throw new Error('标题和路径名为必填项')

  const targetDir = path.join(process.cwd(), 'content', slug)
  await fs.mkdir(targetDir, { recursive: true })
  
  await fs.writeFile(
    path.join(targetDir, 'index.mdx'), 
    generateIndexContent(title, description, order, cover), 
    'utf-8'
  )

  return { success: true, url: `/studio?book=${slug}` }
}

// 2. 创建章节 (创建子文件夹 + index.mdx)
export async function createChapter(formData: FormData) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')
  const bookSlug = formData.get('bookSlug') as string
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const description = formData.get('description') as string
  const order = parseInt(formData.get('order') as string || '10')

  if (!bookSlug || !title || !slug) throw new Error('信息不完整')

  const targetDir = path.join(process.cwd(), 'content', bookSlug, slug)
  await fs.mkdir(targetDir, { recursive: true })

  await fs.writeFile(
    path.join(targetDir, 'index.mdx'), 
    generateIndexContent(title, description, order), 
    'utf-8'
  )

  return { success: true, url: `/studio?book=${bookSlug}` }
}

// 3. 创建文章 (创建 .mdx 文件)
export async function createPage(formData: FormData) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')
  const bookSlug = formData.get('bookSlug') as string
  const chapterSlug = formData.get('chapterSlug') as string
  const title = formData.get('title') as string
  const filename = formData.get('filename') as string
  const description = formData.get('description') as string
  const order = parseInt(formData.get('order') as string || '10')

  if (!bookSlug || !title || !filename) throw new Error('信息不完整')

  const safeFilename = filename.endsWith('.mdx') ? filename : `${filename}.mdx`
  const targetDir = path.join(process.cwd(), 'content', bookSlug, chapterSlug || '')
  
  await fs.mkdir(targetDir, { recursive: true })

  const content = `---
title: ${title}
description: ${description || ''}
order: ${order}
---

# ${title}

在此处开始写作...
`
  await fs.writeFile(path.join(targetDir, safeFilename), content, 'utf-8')

  const query = chapterSlug ? `book=${bookSlug}&chapter=${chapterSlug}` : `book=${bookSlug}`
  return { success: true, url: `/studio?${query}` }
}

// 4. 更新文章内容
export async function updatePage(relativePath: string, content: string) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')
  const absolutePath = path.join(process.cwd(), 'content', relativePath)
  
  try {
    await fs.writeFile(absolutePath, content, 'utf-8')
    return { success: true }
  } catch (error) {
    console.error("Save failed:", error)
    throw new Error('Failed to save file')
  }
}

// 5. 移动/重命名文章
export async function movePage(formData: FormData) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')

  const currentPath = formData.get('currentPath') as string 
  const targetBook = formData.get('targetBook') as string
  const targetChapter = formData.get('targetChapter') as string
  const targetFilename = formData.get('targetFilename') as string

  if (!currentPath || !targetBook || !targetFilename) {
    throw new Error('Missing required fields')
  }

  const safeCurrentPath = currentPath.endsWith('.mdx') ? currentPath : `${currentPath}.mdx`
  const oldAbsolutePath = path.join(process.cwd(), 'content', safeCurrentPath)
  
  const targetDir = path.join(process.cwd(), 'content', targetBook, targetChapter || '')
  const safeTargetFilename = targetFilename.endsWith('.mdx') ? targetFilename : `${targetFilename}.mdx`
  const targetAbsolutePath = path.join(targetDir, safeTargetFilename)

  try {
    await fs.access(oldAbsolutePath)
  } catch (error) {
    throw new Error(`Source file not found: ${safeCurrentPath}`)
  }

  await fs.mkdir(targetDir, { recursive: true })

  try {
    await fs.rename(oldAbsolutePath, targetAbsolutePath)
  } catch (error) {
    throw new Error('Failed to move file')
  }

  const query = targetChapter ? `book=${targetBook}&chapter=${targetChapter}` : `book=${targetBook}`
  return { success: true, url: `/studio?${query}` }
}

// 6. 批量更新排序权重 (用于拖拽排序)
export async function updateBatchOrders(items: { path: string; order: number }[]) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')

  for (const item of items) {
    const absolutePath = path.join(process.cwd(), 'content', item.path)
    try {
      const raw = await fs.readFile(absolutePath, 'utf-8')
      const updated = raw.replace(/order:\s*\d+/, `order: ${item.order}`)
      await fs.writeFile(absolutePath, updated, 'utf-8')
    } catch (err) {
      console.error(`Failed to update order for ${item.path}`, err)
    }
  }
  
  return { success: true }
}

// 7. 更新导航配置
export async function updateNavConfig(nav: Array<{ title: string; href: string }>) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')

  const configPath = path.join(process.cwd(), 'config', 'site.yaml')
  try {
    const fileContents = await fs.readFile(configPath, 'utf8')
    const config = yaml.load(fileContents) as any
    
    config.nav = nav.slice(0, 5)
    
    const newYaml = yaml.dump(config, { indent: 2 })
    await fs.writeFile(configPath, newYaml, 'utf8')
    
    revalidatePath('/', 'layout')
    
    return { success: true }
  } catch (error) {
    console.error('Failed to update nav config:', error)
    throw new Error('配置保存失败')
  }
}

// 8. 删除内容 (支持删除文件或目录)
export async function deleteContent(relativePath: string) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')

  const absolutePath = path.join(process.cwd(), 'content', relativePath)
  
  try {
    const stats = await fs.stat(absolutePath)
    if (stats.isDirectory()) {
      await fs.rm(absolutePath, { recursive: true, force: true })
    } else {
      await fs.unlink(absolutePath)
    }
    
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete content:', error)
    throw new Error('删除失败')
  }
}

// 9. 精准更新元数据 (不影响正文)
export async function updateMetadata(relativePath: string, data: any) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')

  const absolutePath = path.join(process.cwd(), 'content', relativePath)
  try {
    const raw = await fs.readFile(absolutePath, 'utf-8')
    const { content } = matter(raw)
    
    // 合并新旧元数据
    const { data: oldData } = matter(raw)
    const newData = { ...oldData, ...data }
    
    const updated = matter.stringify(content, newData)
    await fs.writeFile(absolutePath, updated, 'utf-8')
    
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (error) {
    console.error('Failed to update metadata:', error)
    throw new Error('更新失败')
  }
}

// 10. 更新 UI 配置
export async function updateUiConfig(ui: { heroTitleSize: string }) {
  if (process.env.NODE_ENV !== 'development') throw new Error('开发环境专供功能')

  const configPath = path.join(process.cwd(), 'config', 'site.yaml')
  try {
    const fileContents = await fs.readFile(configPath, 'utf8')
    const config = yaml.load(fileContents) as any
    config.ui = ui
    const newYaml = yaml.dump(config, { indent: 2 })
    await fs.writeFile(configPath, newYaml, 'utf8')
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (error) {
    throw new Error('UI 配置保存失败')
  }
}
