"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { TreeNode } from "@/lib/tree"

interface SidebarProps {
  items: TreeNode[]
}

export function Sidebar({ items }: SidebarProps) {
  const pathname = usePathname()

  if (!items.length) return null

  return (
    <div className="w-full pb-20">
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="space-y-1">
            {items.map((item, index) => (
              <SidebarItem key={index} item={item} pathname={pathname} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SidebarItem({ item, pathname }: { item: TreeNode; pathname: string | null }) {
  // 判断当前项是否激活
  const isActive = pathname === item.url
  const hasChildren = item.items.length > 0

  return (
    <div className="block">
      {item.url !== '#' ? (
        <Link
          href={item.url}
          className={cn(
            "group flex w-full items-center rounded-md border border-transparent px-2 py-1 text-sm font-medium hover:underline",
            isActive
              ? "font-bold text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {item.title}
        </Link>
      ) : (
        <h4 className="mb-1 mt-4 rounded-md px-2 py-1 text-sm font-semibold text-foreground">
          {item.title}
        </h4>
      )}

      {hasChildren && (
        <div className="ml-4 grid grid-flow-row auto-rows-max text-sm">
          {item.items.map((child, index) => (
            <SidebarItem key={index} item={child} pathname={pathname} />
          ))}
        </div>
      )}
    </div>
  )
}
