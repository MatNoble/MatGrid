import fs from 'fs'
import path from 'path'
import yaml from 'js-yaml'

export interface SiteConfig {
  name: string
  title: string
  description: string
  author: string
  logo: {
    icon: string
    text: string
  }
  nav: Array<{
    title: string
    href: string
  }>
  footer: {
    copyright: string
  }
  ui: {
    heroTitleSize: 'small' | 'medium' | 'large' | 'huge' // 语义化配置
  }
  features: {
    enableMath: boolean
  }
}

let cachedConfig: SiteConfig | null = null

export function getSiteConfig(): SiteConfig {
  // 开发模式下强制每次读取硬盘，绝对不使用缓存
  if (process.env.NODE_ENV === 'production' && cachedConfig) {
    return cachedConfig
  }

  const configPath = path.join(process.cwd(), 'config', 'site.yaml')
  const fileContents = fs.readFileSync(configPath, 'utf8')
  const config = yaml.load(fileContents) as SiteConfig
  
  // 设置默认值
  if (!config.ui) config.ui = { heroTitleSize: 'huge' }
  
  // 仅在生产环境缓存
  if (process.env.NODE_ENV === 'production') {
    cachedConfig = config
  }
  
  return config
}

// 移除静态导出，强制调用函数
// export const siteConfig = getSiteConfig() 