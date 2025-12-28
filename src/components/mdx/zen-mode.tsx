"use client"

import * as React from "react"
import { Icons } from "@/components/icons"
import { cn } from "@/lib/utils"

export function ZenModeToggle() {
  const [isZen, setIsZen] = React.useState(false)

  React.useEffect(() => {
    const body = document.body
    if (isZen) {
      body.classList.add("zen-mode-active")
    } else {
      body.classList.remove("zen-mode-active")
    }
  }, [isZen])

  // Handle ESC key to exit Zen Mode
  React.useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZen(false)
    }
    window.addEventListener("keydown", handleEsc)
    return () => window.removeEventListener("keydown", handleEsc)
  }, [])

  return (
    <div className={cn(
      isZen && "fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-3 group transition-opacity duration-700",
      isZen ? "opacity-20 hover:opacity-100" : "opacity-100"
    )}>
      {isZen && (
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 bg-zinc-100/50 dark:bg-zinc-900/50 backdrop-blur-md px-4 py-1.5 rounded-full border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
          Press ESC to Exit
        </span>
      )}
      <button
        onClick={() => setIsZen(!isZen)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-all rounded-full border shadow-sm",
          isZen 
            ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white scale-100 shadow-xl" 
            : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800"
        )}
        title={isZen ? "恢复舞台 (Esc)" : "剧场专注"}
      >
        {isZen ? (
          <>
            <Icons.close className="w-3.5 h-3.5" />
            <span>恢复舞台</span>
          </>
        ) : (
          <>
            <Icons.sun className="w-3.5 h-3.5" />
            <span>剧场专注</span>
          </>
        )}
      </button>
    </div>
  )
}
