import { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/studio",  // 保护管理后台不被抓取
          "/editor",  // 保护编辑器
          "/api",     // 保护内部接口
        ],
      },
      {
        userAgent: "GPTBot", // 专门针对 OpenAI 的爬虫
        allow: "/",
        disallow: ["/studio", "/editor"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
