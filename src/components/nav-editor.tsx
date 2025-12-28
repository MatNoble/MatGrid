'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateNavConfig } from '@/app/actions'
import { Icons } from '@/components/icons'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface NavEditorProps {
  initialNav: Array<{ title: string; href: string }>
}

export function NavEditor({ initialNav }: NavEditorProps) {
  const router = useRouter()
  const [navItems, setNavItems] = useState(initialNav)
  const [isEditing, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleAdd = () => {
    if (navItems.length >= 5) {
      toast.error('导航栏最多支持 5 个自定义链接')
      return
    }
    setNavItems([...navItems, { title: '新链接', href: '#' }])
    setIsDirty(true)
  }

  const handleUpdate = (index: number, field: 'title' | 'href', value: string) => {
    const newItems = [...navItems]
    newItems[index] = { ...newItems[index], [field]: value }
    setNavItems(newItems)
    setIsDirty(true)
  }

  const handleRemove = (index: number) => {
    setNavItems(navItems.filter((_, i) => i !== index))
    setIsDirty(true)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateNavConfig(navItems)
      toast.success('导航配置已更新')
      setIsDirty(false)
      router.refresh()
    } catch (err) {
      toast.error('保存失败')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border rounded-3xl p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">导航栏配置</h3>
          <p className="text-sm text-zinc-500 font-medium">可视化管理顶部菜单项 (最多5个)</p>
        </div>
        <button 
          onClick={handleAdd}
          disabled={navItems.length >= 5}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-full hover:scale-105 active:scale-95 transition-all shadow-md disabled:opacity-30 disabled:scale-100"
        >
          <Icons.add className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-wider">新增</span>
        </button>
      </div>

      <div className="space-y-3">
        {navItems.map((item, index) => (
          <div key={index} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-300">
            <div className="flex-1 grid grid-cols-2 gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-transparent focus-within:border-zinc-200 transition-all">
              <input 
                value={item.title} 
                onChange={(e) => handleUpdate(index, 'title', e.target.value)}
                placeholder="标题"
                className="bg-transparent text-sm font-bold outline-none"
              />
              <input 
                value={item.href} 
                onChange={(e) => handleUpdate(index, 'href', e.target.value)}
                placeholder="链接 (如 /about 或 https://...)"
                className="bg-transparent text-sm text-zinc-500 outline-none"
              />
            </div>
            <button 
              onClick={() => handleRemove(index)}
              className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
            >
              <Icons.trash className="w-4 h-4" />
            </button>
          </div>
        ))}
        {navItems.length === 0 && (
          <p className="text-center py-6 text-zinc-400 italic text-sm">目前没有自定义导航链接</p>
        )}
      </div>

      {isEditing && (
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="w-full h-12 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-full font-bold shadow-lg animate-in fade-in zoom-in-95"
        >
          {isSaving ? '正在保存...' : '保存更改'}
        </button>
      )}
    </div>
  )
}
