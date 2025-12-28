'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { updatePage } from '@/app/actions'
import { Icons } from '@/components/icons'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import matter from 'gray-matter'

// Preview Components
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import '@/styles/mdx.css'

interface EditorProps {
  filePath: string
  initialContent: string
  backLink: string
  title: string
}

export function MdxEditor({ filePath, initialContent, backLink, title }: EditorProps) {
  const router = useRouter()
  
  // Tabs: 'write' | 'settings'
  const [activeTab, setActiveTab] = useState<'write' | 'settings'>('write')
  
  // State
  const [fullContent, setFullContent] = useState(initialContent)
  const [isSaving, setIsSaving] = useState(false)
  const [isDirty, setIsDirty] = useState(false)

  // Parse Frontmatter and Body
  const { data: metadata, content: body } = matter(fullContent)

  // Sub-states for Metadata (Form control)
  const [metaState, setMetaState] = useState(metadata)
  const [bodyState, setBodyState] = useState(body)

  // Sync back to fullContent when either changes
  useEffect(() => {
    try {
      const newFullContent = matter.stringify(bodyState, metaState)
      setFullContent(newFullContent)
      if (newFullContent !== initialContent) {
        setIsDirty(true)
      }
    } catch (e) {
      console.error("Stringify error", e)
    }
  }, [metaState, bodyState, initialContent])

  const handleSave = useCallback(async () => {
    if (!isDirty) return
    setIsSaving(true)
    try {
      await updatePage(filePath, fullContent)
      setIsDirty(false)
      toast.success('更改已永久保存')
      router.refresh()
    } catch (err) {
      toast.error('保存失败')
    } finally {
      setIsSaving(false)
    }
  }, [filePath, fullContent, isDirty, router])

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleSave])

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#fafafa] dark:bg-zinc-950 transition-colors duration-500">
      {/* --- Contextual Toolbar (Apple Hub Style) --- */}
      <header className="flex items-center justify-between px-6 py-3 border-b bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => router.push(backLink)}
            className="flex items-center text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all active:scale-95"
          >
            <Icons.chevronLeft className="w-4 h-4 mr-1" />
            退出
          </button>
          
          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
          
          <nav className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('write')}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'write' ? "bg-white dark:bg-zinc-700 shadow-sm text-primary" : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              内容写作
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'settings' ? "bg-white dark:bg-zinc-700 shadow-sm text-primary" : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              属性配置
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end mr-2">
             <span className="text-[10px] font-black uppercase text-zinc-400 tracking-tighter leading-none">Status</span>
             <span className={cn("text-[10px] font-bold mt-1", isDirty ? "text-orange-500" : "text-green-500")}>
               {isDirty ? '● 未保存' : '已同步'}
             </span>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving || !isDirty}
            className={cn(
              "px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all shadow-lg",
              isDirty 
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:scale-105 active:scale-95" 
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
            )}
          >
            {isSaving ? '正在写入...' : '保存更改'}
          </button>
        </div>
      </header>

      {/* --- Main Workspace --- */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'write' ? (
          <div className="flex h-full divide-x dark:divide-zinc-800">
            {/* Left: Editor */}
            <div className="flex-1 bg-white dark:bg-zinc-950 relative">
              <textarea
                value={bodyState}
                onChange={(e) => setBodyState(e.target.value)}
                className="w-full h-full resize-none p-10 font-mono text-[15px] leading-[1.8] outline-none bg-transparent caret-primary"
                spellCheck={false}
                placeholder="在此输入您的内容..."
              />
            </div>
            
            {/* Right: Live Preview */}
            <div className="flex-1 overflow-y-auto bg-zinc-50/50 dark:bg-zinc-950 p-10 custom-scrollbar scroll-smooth">
              <div className="max-w-2xl mx-auto prose prose-zinc dark:prose-invert">
                <header className="mb-10 pb-10 border-b">
                   <h1 className="mb-2 tracking-tighter font-black">{metaState.title || '无标题'}</h1>
                   <p className="text-zinc-500 italic">{metaState.description || '暂无简介'}</p>
                </header>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {bodyState}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ) : (
          /* --- Metadata Settings (Psychology-led Setup) --- */
          <div className="h-full overflow-y-auto bg-[#f5f5f7] dark:bg-zinc-950 flex flex-col items-center py-20 px-6">
            <div className="max-w-xl w-full space-y-12">
              <section className="space-y-6">
                <header>
                  <h2 className="text-2xl font-black tracking-tight">基本身份</h2>
                  <p className="text-sm text-zinc-500 font-medium">定义内容的展示名称与核心描述</p>
                </header>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">显示标题 (Title)</label>
                    <input 
                      value={metaState.title || ''} 
                      onChange={(e) => setMetaState({ ...metaState, title: e.target.value })}
                      className="w-full h-14 px-5 bg-white dark:bg-zinc-900 border rounded-2xl outline-none focus:ring-4 focus:ring-zinc-200 dark:focus:ring-white/5 transition-all font-bold text-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">简要描述 (Description)</label>
                    <textarea 
                      value={metaState.description || ''} 
                      onChange={(e) => setMetaState({ ...metaState, description: e.target.value })}
                      className="w-full h-24 p-5 bg-white dark:bg-zinc-900 border rounded-2xl outline-none focus:ring-4 focus:ring-zinc-200 dark:focus:ring-white/5 transition-all font-medium text-sm resize-none"
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-6">
                <header>
                  <h2 className="text-2xl font-black tracking-tight">展示控制</h2>
                  <p className="text-sm text-zinc-500 font-medium">管理封面图与排列权重</p>
                </header>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">封面图片 URL (Cover)</label>
                    <input 
                      value={metaState.cover || ''} 
                      onChange={(e) => setMetaState({ ...metaState, cover: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full h-14 px-5 bg-white dark:bg-zinc-900 border rounded-2xl outline-none transition-all font-mono text-xs"
                    />
                    {metaState.cover && (
                      <div className="mt-4 aspect-video w-full rounded-2xl overflow-hidden border">
                        <img src={metaState.cover} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">排序权重 (Order Index)</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="number"
                        value={metaState.order ?? 10} 
                        onChange={(e) => setMetaState({ ...metaState, order: parseInt(e.target.value) })}
                        className="w-32 h-14 px-5 bg-white dark:bg-zinc-900 border rounded-2xl outline-none transition-all font-bold"
                      />
                      <p className="text-xs text-zinc-400 font-medium">数值越小排列越靠前</p>
                    </div>
                  </div>
                </div>
              </section>
              
              <div className="py-10 text-center">
                 <p className="text-[10px] font-bold text-zinc-300 dark:text-zinc-700 uppercase tracking-[0.3em]">Built with Passion by OpenBook</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}