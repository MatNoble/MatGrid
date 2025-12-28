import { docs } from "#site/content"
import { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  // 1. 基础页面
  const routes = ["", "/studio"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "daily" as const,
    priority: 1,
  }))

  // 2. 动态内容页面 (所有的书籍、章节、文章)
  const docRoutes = docs.map((doc) => ({
    url: `${baseUrl}/${doc.slugAsParams}`,
    lastModified: new Date().toISOString(), // 理想情况下应该使用 doc.date 或文件修改时间
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }))

  return [...routes, ...docRoutes]
}
