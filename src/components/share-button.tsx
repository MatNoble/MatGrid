"use client"

import * as React from "react"
import { Icons } from "@/components/icons"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export function ShareButton({ className }: { className?: string }) {
  const handleShare = async () => {
    const shareData = {
      title: document.title,
      text: "分享自 MatGrid - 现代矩阵式知识框架",
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        toast.success("链接已复制到剪贴板")
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        toast.error("分享失败")
      }
    }
  }

  return (
    <button
      onClick={handleShare}
      className={cn(
        "p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500",
        className
      )}
      title="分享此页"
    >
      <Icons.share className="h-5 w-5" />
      <span className="sr-only">分享</span>
    </button>
  )
}
