"use client"

import { usePathname } from "next/navigation"
import { ParticleBackground } from "@/components/particle-background"

export function BackgroundProvider() {
  const pathname = usePathname()
  
  // 定义排除路径：书籍阅读页面不需要背景
  // 判断逻辑：如果路径不为空，且不是 studio，且不是首页，则认为是书籍阅读页
  const isDocPage = pathname !== "/" && !pathname.startsWith("/studio") && !pathname.startsWith("/editor")

  if (isDocPage) return null

  return <ParticleBackground />
}
