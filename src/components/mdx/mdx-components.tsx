import * as React from "react"
import Image from "next/image"
import * as runtime from "react/jsx-runtime"
import { Callout } from "@/components/mdx/callout"
import { cn } from "@/lib/utils"

const useMDX = (code: string) => {
  const fn = new Function(code)
  return fn({ ...runtime }).default
}

const components = {
  Image,
  Callout,
  // Add other components here
}

interface MdxProps {
  code: string
}

export function MDXContent({ code }: MdxProps) {
  // 防御性编程：如果 code 为空，直接返回 null
  if (!code) return null
  
  const Component = useMDX(code)
  return <Component components={components} />
}
