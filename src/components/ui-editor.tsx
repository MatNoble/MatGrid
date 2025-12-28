'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateUiConfig } from '@/app/actions'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface UiEditorProps {
  currentSize: string
}

export function UiEditor({ currentSize }: UiEditorProps) {
  const router = useRouter()
  const [size, setSize] = useState(currentSize)
  const [isSaving, setIsSaving] = useState(false)

  const options = [
    { value: 'small', label: '小 (Small)' },
    { value: 'medium', label: '中 (Medium)' },
    { value: 'large', label: '大 (Large)' },
    { value: 'huge', label: '特大 (Huge)' },
  ]

  const handleSave = async (newSize: string) => {
    setSize(newSize)
    setIsSaving(true)
    try {
      await updateUiConfig({ heroTitleSize: newSize })
      toast.success('标题尺寸已更新')
      router.refresh()
    } catch (err) {
      toast.error('保存失败')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border rounded-3xl p-8 shadow-sm space-y-6">
      <div>
        <h3 className="text-xl font-bold">首页视觉配置</h3>
        <p className="text-sm text-zinc-500 font-medium">调整主标题显示等级</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => handleSave(opt.value)}
            disabled={isSaving}
            className={cn(
              "px-6 py-3 rounded-2xl text-sm font-bold transition-all",
              size === opt.value
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-lg scale-105"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
