import { getSiteConfig } from "@/lib/config"

export function SiteFooter() {
  const siteConfig = getSiteConfig()
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t py-12 bg-zinc-50/50 dark:bg-black/20">
      <div className="container max-w-6xl mx-auto px-4 text-center space-y-4">
        <p className="text-xs font-medium text-zinc-400 tracking-widest uppercase">
          {siteConfig.footer.copyright.replace('${year}', currentYear.toString())}
        </p>
        <div className="flex justify-center items-center gap-4 text-[10px] font-bold text-zinc-300 dark:text-zinc-700 uppercase tracking-[0.2em]">
           <span>OpenSource</span>
           <span className="w-1 h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
           <span>Knowledge First</span>
        </div>
      </div>
    </footer>
  )
}
