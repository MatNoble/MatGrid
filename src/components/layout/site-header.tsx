import Link from "next/link"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Icons } from "@/components/icons"
import { getSiteConfig } from "@/lib/config" 
import { ModeToggle } from "@/components/mode-toggle"
import { ShareButton } from "@/components/share-button"
import { MainNav } from "./main-nav"

export function SiteHeader() {
  const siteConfig = getSiteConfig()
  const LogoIcon = (Icons as any)[siteConfig.logo.icon] || Icons.logo

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-2 group">
            <LogoIcon className="h-6 w-6 text-primary transition-colors duration-500" />
            <span className={cn(
              "hidden font-black text-xl tracking-tighter sm:inline-block transition-colors duration-500",
              "select-none antialiased" // 防止渲染干扰
            )}>
              {siteConfig.logo.text}
            </span>
          </Link>
          
          <MainNav items={siteConfig.nav} />
        </div>
        
        {/* Mobile Brand */}
        <div className="flex md:hidden items-center gap-2">
            <Link href="/" className="flex items-center space-x-2 font-black text-lg tracking-tighter">
                 <LogoIcon className="h-5 w-5" />
                 <span>{siteConfig.logo.text}</span>
            </Link>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center space-x-1 text-zinc-500">
            {process.env.NODE_ENV === 'development' && (
              <Link
                href="/studio"
                className="mr-2 flex items-center gap-2 text-xs font-black uppercase tracking-widest hover:text-primary transition-all px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full"
              >
                <Icons.settings className="h-3 w-3" />
                <span>创作中心</span>
              </Link>
            )}
            <ShareButton />
            <Link
              href="https://github.com/MatNoble/OpenBook"
              target="_blank"
              rel="noreferrer"
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              title="Built with OpenBook"
            >
              <Icons.gitHub className="h-5 w-5" />
              <span className="sr-only">GitHub</span>
            </Link>
             <ModeToggle />
          </nav>
        </div>
      </div>
    </header>
  )
}