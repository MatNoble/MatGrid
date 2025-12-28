"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

interface MainNavProps {
  items: Array<{
    title: string
    href: string
  }>
}

export function MainNav({ items }: MainNavProps) {
  const pathname = usePathname()

  return (
    <nav className="flex items-center space-x-6 text-sm font-bold">
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href))
        const isExternal = item.href.startsWith('http')
        
        return (
          <Link
            key={item.href}
            href={item.href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noreferrer" : undefined}
            className={cn(
              "transition-colors hover:text-primary text-sm font-bold tracking-tight",
              isActive ? "text-primary border-b-2 border-primary pb-1" : "text-muted-foreground hover:opacity-80"
            )}
          >
            {item.title}
          </Link>
        )
      })}
    </nav>
  )
}
