import { cn } from "@/lib/utils"

interface CalloutProps {
  icon?: string
  title?: string
  children?: React.ReactNode
  type?: "default" | "warning" | "danger" | "info"
}

export function Callout({
  children,
  icon,
  title,
  type = "default",
  ...props
}: CalloutProps) {
  return (
    <div
      className={cn("my-6 flex items-start rounded-md border border-l-4 p-4", {
        "border-l-blue-500 bg-blue-50 dark:bg-blue-900/20": type === "info",
        "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20": type === "warning",
        "border-l-red-500 bg-red-50 dark:bg-red-900/20": type === "danger",
        "bg-muted/50": type === "default",
      })}
      {...props}
    >
      {icon && <span className="mr-4 text-2xl">{icon}</span>}
      <div>
        {title && <div className="font-semibold">{title}</div>}
        <div className="mt-1">{children}</div>
      </div>
    </div>
  )
}
