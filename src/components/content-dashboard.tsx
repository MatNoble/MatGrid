'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createBook, createChapter, createPage, updateBatchOrders, movePage, updateMetadata } from '@/app/actions'
import { Icons } from '@/components/icons'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { UiEditor } from './ui-editor'
import { NavEditor } from './nav-editor'

// DND Kit
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'

interface DashboardProps {
  books: { 
    slug: string; 
    title: string;
    description: string;
    cover: string;
    chapters: { slug: string; title: string; description: string; cover: string; order: number }[];
    pages: { name: string; title: string; description: string; order: number }[]; 
    chapterPages: Record<string, { name: string; title: string; description: string; order: number }[]>;
  }[]
  siteConfig: any
}

// --- Metadata Edit Modal (The Fixed Form) ---
function MetadataModal({ type, item, path, onClose }: { type: 'book' | 'chapter' | 'page', item: any, path: string, onClose: () => void }) {
  const router = useRouter()
  const [formData, setFormData] = useState({
    title: item.title || '',
    description: item.description || '',
    cover: item.cover || '',
    order: item.order ?? 10
  })
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      await updateMetadata(path, formData)
      toast.success('配置已保存')
      router.refresh()
      onClose()
    } catch (err) {
      toast.error('保存失败')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-zinc-900 rounded-[32px] shadow-2xl max-w-lg w-full p-10 space-y-8 animate-in zoom-in-95 border dark:border-zinc-800">
        <header className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-black tracking-tighter">属性配置</h3>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">
              {type === 'book' ? '书籍元数据' : type === 'chapter' ? '章节元数据' : '文章属性'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-all"><Icons.close className="w-6 h-6" /></button>
        </header>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">显示标题</label>
              <input 
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 outline-none font-bold" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">简要描述</label>
              <textarea 
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full h-24 p-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 outline-none text-sm font-medium resize-none" 
              />
            </div>
            {(type === 'book' || type === 'chapter') && (
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">封面图片 URL</label>
                <input 
                  value={formData.cover} 
                  onChange={e => setFormData({...formData, cover: e.target.value})}
                  className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 outline-none text-xs font-mono" 
                  placeholder="https://..."
                />
              </div>
            )}
          </div>
          <button type="submit" disabled={isSaving} className="w-full h-14 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-2xl font-black shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50">
            {isSaving ? '正在保存...' : '确认并应用更改'}
          </button>
        </form>
      </div>
    </div>
  )
}

function SortableArticleItem({ page, urlPath, onEdit, onPreview, onMove, onDelete, onSettings }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: page.name })
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : 0 }

  return (
    <div ref={setNodeRef} style={style} className={cn(
      "group flex items-center justify-between p-4 bg-white dark:bg-zinc-900/50 border rounded-2xl transition-all shadow-sm",
      isDragging ? "opacity-50 scale-[1.02] shadow-xl border-primary ring-4 ring-primary/5" : "hover:border-primary/20 hover:shadow-md"
    )}>
      <div className="flex items-center gap-4">
        <div {...attributes} {...listeners} className="cursor-grab p-1 text-muted-foreground/40 hover:text-primary transition-colors"><Icons.menu className="w-4 h-4" /></div>
        <div className="flex flex-col"><span className="text-sm font-bold tracking-tight">{page.title || page.name}</span><span className="text-[10px] font-mono text-muted-foreground opacity-60 uppercase">{page.name}</span></div>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onEdit} className="p-2 text-xs font-semibold rounded-full hover:bg-primary hover:text-white transition-all px-4">内容写作</button>
        <button onClick={onSettings} className="p-2 text-xs font-semibold rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all px-4">属性配置</button>
        <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800 mx-1" />
        <button onClick={onPreview} className="p-2 text-xs font-semibold rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all">预览</button>
        <button onClick={onMove} className="p-2 text-xs font-semibold rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-muted-foreground transition-all">移动</button>
        <button onClick={onDelete} className="p-2 text-xs font-semibold rounded-full hover:bg-red-50 dark:hover:bg-red-950 text-red-500 transition-all"><Icons.trash className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  )
}

function SortableChapterItem({ chapter, isActive, onClick, onEditMetadata, onDelete }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: `chapter-${chapter.slug}` })
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : 0 }

  return (
    <li ref={setNodeRef} style={style} className="group relative">
      <button onClick={onClick} className={cn(
        "w-full text-left px-4 py-3 rounded-2xl text-sm font-bold transition-all flex items-center gap-2",
        isActive ? "bg-white dark:bg-zinc-800 shadow-md text-zinc-900 dark:text-white" : "text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100",
        isDragging && "opacity-50 shadow-2xl scale-105"
      )}>
        <div {...attributes} {...listeners} className="cursor-grab p-1 opacity-0 group-hover:opacity-100 hover:text-primary transition-all"><Icons.menu className="w-3 h-3" /></div>
        <span className="truncate">📁 {chapter.title}</span>
      </button>
      {!isActive && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
          <button onClick={(e) => { e.stopPropagation(); onEditMetadata(); }} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-full transition-all text-muted-foreground hover:text-primary"><Icons.settings className="w-3.5 h-3.5" /></button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2 hover:bg-red-50 dark:hover:bg-red-950 rounded-full transition-all text-muted-foreground hover:text-red-500"><Icons.trash className="w-3.5 h-3.5" /></button>
        </div>
      )}
    </li>
  )
}

export function ContentDashboard({ books, siteConfig }: DashboardProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const selectedBookSlug = searchParams.get('book')
  const selectedChapterSlug = searchParams.get('chapter')
  const isGlobalSettings = searchParams.get('tab') === 'settings'
  
  const currentBook = books.find(b => b.slug === selectedBookSlug)
  const [mode, setMode] = useState<'view' | 'new-book' | 'new-chapter'>('view')
  const [movingPage, setMovingPage] = useState<string | null>(null)
  const [deletingPath, setDeletingPath] = useState<string | null>(null)
  const [editingMeta, setEditingMeta] = useState<{ type: 'book' | 'chapter' | 'page', item: any, path: string } | null>(null)
  const [targetBookInModal, setTargetBookInModal] = useState<string>('')

  const [localPages, setLocalPages] = useState<any[]>([])
  const [localChapters, setLocalChapters] = useState<any[]>([])

  useEffect(() => {
    if (currentBook) {
      const pages = selectedChapterSlug ? (currentBook as any).chapterPages?.[selectedChapterSlug] || [] : currentBook.pages
      setLocalPages([...pages].sort((a, b) => a.order - b.order))
      setLocalChapters(currentBook.chapters)
    }
  }, [currentBook, selectedChapterSlug])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    if (localPages.some(p => p.name === active.id)) {
      const oldIndex = localPages.findIndex((p) => p.name === active.id)
      const newIndex = localPages.findIndex((p) => p.name === over.id)
      const newOrderedPages = arrayMove(localPages, oldIndex, newIndex)
      setLocalPages(newOrderedPages)
      const updates = newOrderedPages.map((page, index) => {
        const rawSlug = selectedChapterSlug ? `${selectedBookSlug}/${selectedChapterSlug}/${page.name}` : `${selectedBookSlug}/${page.name}`
        return { path: rawSlug, order: (index + 1) * 10 }
      })
      try { await updateBatchOrders(updates); toast.success('文章顺序已同步') } catch (err) { toast.error('同步失败') }
    } 
    else if (active.id.toString().startsWith('chapter-')) {
      const activeSlug = active.id.toString().replace('chapter-', '')
      const overSlug = over.id.toString().replace('chapter-', '')
      const oldIndex = localChapters.findIndex(c => c.slug === activeSlug)
      const newIndex = localChapters.findIndex(c => c.slug === overSlug)
      const newOrderedChapters = arrayMove(localChapters, oldIndex, newIndex)
      setLocalChapters(newOrderedChapters)
      const updates = newOrderedChapters.map((chapter, index) => ({ path: `${selectedBookSlug}/${chapter.slug}/index.mdx`, order: (index + 1) * 10 }))
      try { await updateBatchOrders(updates); toast.success('章节顺序已同步') } catch (err) { toast.error('同步失败') }
    }
  }

  // Handlers
  async function handleDelete() {
    if (!deletingPath) return
    try {
      const { deleteContent } = await import('@/app/actions')
      await deleteContent(deletingPath)
      toast.success('内容已永久删除')
      setDeletingPath(null)
      router.refresh()
    } catch (err) { toast.error('删除失败') }
  }

  async function handleAction(fn: any, formData: FormData, successMsg: string) {
    try {
      const result = await fn(formData)
      if (result.success) {
        toast.success(successMsg)
        setMode('view')
        router.push(result.url)
        router.refresh()
      }
    } catch (err) { toast.error('操作失败') }
  }

  async function handleMove(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    if (!formData.get('targetFilename')) formData.set('targetFilename', movingPage?.split('/').pop() || '')
    try {
      const { movePage } = await import('@/app/actions')
      const result = await movePage(formData)
      if (result?.url) { toast.success('移动成功'); setMovingPage(null); router.push(result.url); router.refresh() }
    } catch (err) { toast.error('移动失败') }
  }

  const getChaptersForBook = (bookSlug: string) => {
    const book = books.find(b => b.slug === bookSlug)
    return book?.chapters || []
  }

  if (isGlobalSettings) {
    return (
      <div className="max-w-4xl mx-auto space-y-10 py-8">
        <header className="flex items-center gap-6 mb-12">
          <button onClick={() => router.push('/studio')} className="w-12 h-12 flex items-center justify-center border rounded-full hover:bg-white dark:hover:bg-zinc-800 transition-all"><Icons.chevronLeft className="w-6 h-6" /></button>
          <div><h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">站点全局设置</h1><p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">Global Site Configuration</p></div>
        </header>
        <div className="grid gap-10">
          <UiEditor currentSize={siteConfig.ui?.heroTitleSize || 'huge'} />
          <NavEditor initialNav={siteConfig.nav} />
        </div>
      </div>
    )
  }

  if (!selectedBookSlug || !currentBook) {
    return (
      <div className="max-w-5xl mx-auto space-y-12 py-8 px-4">
        <header className="flex items-end justify-between">
          <div className="space-y-1"><h1 className="text-4xl font-extrabold tracking-tight">创作中心</h1><p className="text-zinc-500 font-medium italic">Creator Hub</p></div>
          <div className="flex gap-3">
            <button onClick={() => router.push('/studio?tab=settings')} className="h-12 px-6 border rounded-full font-bold hover:bg-white dark:hover:bg-zinc-800 transition-all flex items-center gap-2"><Icons.settings className="w-4 h-4" /> 站点设置</button>
            <button onClick={() => setMode(mode === 'new-book' ? 'view' : 'new-book')} className="h-12 px-6 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-full font-bold shadow-lg hover:scale-105 active:scale-95 transition-all">+ 新建书籍</button>
          </div>
        </header>

        {mode === 'new-book' && (
          <div className="p-8 bg-white dark:bg-zinc-900 border rounded-3xl shadow-2xl animate-in slide-in-from-top-8 duration-500 mb-10">
             <h3 className="text-xl font-bold mb-6 font-black">开始新的创作</h3>
             <form onSubmit={(e) => { e.preventDefault(); handleAction(createBook, new FormData(e.currentTarget), '书籍创建成功') }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><label className="text-[10px] font-black uppercase text-zinc-400 ml-1">书籍名称</label><input name="title" className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 outline-none" required /></div>
                  <div className="space-y-2"><label className="text-[10px] font-black uppercase text-zinc-400 ml-1">路径 Slug</label><input name="slug" className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 outline-none" required /></div>
                </div>
                <div className="space-y-2"><label className="text-[10px] font-black uppercase text-zinc-400 ml-1">封面图 URL (可选)</label><input name="cover" placeholder="https://..." className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 outline-none" /></div>
                <button type="submit" className="w-full h-14 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-full font-black shadow-lg">立即开启新篇章</button>
             </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {books.map(book => (
            <div key={book.slug} onClick={() => router.push(`/studio?book=${book.slug}`)} className="group cursor-pointer bg-white dark:bg-zinc-900 border rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl transition-all duration-300">
              <div className="flex flex-col h-full justify-between gap-10">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 rounded-3xl group-hover:bg-zinc-900 dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-zinc-900 transition-all"><Icons.post className="w-8 h-8" /></div>
                  <div><h3 className="text-2xl font-black leading-none mb-2">{book.title}</h3><p className="text-zinc-400 text-sm font-bold uppercase tracking-widest">{book.chapters.length} 章节 · {book.pages.length} 根目录文章</p></div>
                </div>
                <div className="flex justify-end"><div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center group-hover:translate-x-2 transition-transform shadow-inner"><Icons.chevronRight className="w-6 h-6" /></div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-10 animate-in fade-in duration-500 px-4">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button onClick={() => router.push('/studio')} className="w-12 h-12 flex items-center justify-center border rounded-full hover:bg-white dark:hover:bg-zinc-800 shadow-sm transition-all"><Icons.chevronLeft className="w-6 h-6" /></button>
          <div><h2 className="text-3xl font-black tracking-tighter">{currentBook.title}</h2><p className="text-zinc-400 font-bold uppercase text-[10px] tracking-widest mt-1 italic">{currentBook.slug}</p></div>
        </div>
        <button onClick={() => setEditingMeta({ type: 'book', item: currentBook, path: `${currentBook.slug}/index.mdx` })} className="h-12 px-6 border rounded-full font-bold flex items-center gap-2 hover:bg-white dark:hover:bg-zinc-800 shadow-sm transition-all"><Icons.settings className="w-4 h-4" /> 书籍属性配置</button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-6">
          <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 rounded-[2rem] border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 transition-all">
            <div className="flex items-center justify-between mb-6">
               <h3 className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">目录结构</h3>
               <button onClick={() => setMode('new-chapter')} className="text-[10px] font-black uppercase text-primary hover:underline transition-all">新增章节</button>
            </div>
            <ul className="space-y-2">
               <li><button onClick={() => router.push(`/studio?book=${selectedBookSlug}`)} className={cn("w-full text-left px-4 py-3 rounded-2xl text-sm font-bold transition-all", !selectedChapterSlug ? "bg-white dark:bg-zinc-800 shadow-md text-zinc-900 dark:text-white" : "text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100")}>📂 根目录</button></li>
               <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
                 {/* @ts-ignore */}
                 <SortableContext items={localChapters.map(c => `chapter-${c.slug}`)} strategy={verticalListSortingStrategy}>
                   {localChapters.map(chapter => (
                     <SortableChapterItem key={chapter.slug} chapter={chapter} isActive={selectedChapterSlug === chapter.slug} onClick={() => router.push(`/studio?book=${selectedBookSlug}&chapter=${chapter.slug}`)} onEditMetadata={() => setEditingMeta({ type: 'chapter', item: chapter, path: `${selectedBookSlug}/${chapter.slug}/index.mdx` })} onDelete={() => setDeletingPath(`${selectedBookSlug}/${chapter.slug}`)} />
                   ))}
                 </SortableContext>
               </DndContext>
            </ul>
          </div>
        </div>

        <div className="md:col-span-8 space-y-8">
           {mode === 'new-chapter' && (
             <div className="p-8 bg-zinc-900 text-white rounded-[2rem] shadow-2xl animate-in zoom-in-95">
                <div className="flex items-center justify-between mb-6"><h3 className="text-xl font-bold font-black">新建章节</h3><button onClick={() => setMode('view')}><Icons.close className="w-5 h-5" /></button></div>
                <form onSubmit={(e) => { e.preventDefault(); handleAction(createChapter, new FormData(e.currentTarget), '章节创建成功') }} className="space-y-6">
                  <input type="hidden" name="bookSlug" value={selectedBookSlug} />
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2"><label className="text-[10px] font-black uppercase opacity-50">章节标题</label><input name="title" className="w-full h-12 px-4 border-none rounded-xl bg-zinc-800 outline-none" required /></div>
                    <div className="space-y-2"><label className="text-[10px] font-black uppercase opacity-50">Slug</label><input name="slug" className="w-full h-12 px-4 border-none rounded-xl bg-zinc-800 outline-none" required /></div>
                  </div>
                  <button type="submit" className="w-full py-4 bg-white text-zinc-900 rounded-xl font-black shadow-lg">确认创建</button>
                </form>
             </div>
           )}

           <div className="p-8 bg-zinc-100 dark:bg-zinc-900/30 rounded-[2.5rem] space-y-8 border border-zinc-200 dark:border-zinc-800">
              <header className="space-y-1 border-b border-zinc-200 dark:border-zinc-800 pb-6"><h3 className="text-2xl font-black">{selectedChapterSlug ? currentBook.chapters.find(c => c.slug === selectedChapterSlug)?.title || selectedChapterSlug : '根目录'}内容</h3><p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest italic">Articles & Reordering</p></header>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
                {/* @ts-ignore */}
                <SortableContext items={localPages.map(p => p.name)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-3">
                    {localPages.map((page) => {
                      const urlPath = (selectedChapterSlug ? `${selectedBookSlug}/${selectedChapterSlug}/${page.name.replace(/\.mdx$/, '')}` : `${selectedBookSlug}/${page.name.replace(/\.mdx$/, '')}`).replace(/^\d+-/, '').replace(/\/\d+-/g, '/')
                      const rawPath = selectedChapterSlug ? `${selectedBookSlug}/${selectedChapterSlug}/${page.name}` : `${selectedBookSlug}/${page.name}`
                      return <SortableArticleItem key={page.name} page={page} urlPath={urlPath} onEdit={() => router.push(`/editor/${urlPath}`)} onSettings={() => setEditingMeta({ type: 'page', item: page, path: rawPath })} onPreview={() => router.push(`/${urlPath}`)} onMove={() => { setMovingPage(rawPath); setTargetBookInModal(selectedBookSlug || '') }} onDelete={() => setDeletingPath(rawPath)} />
                    })}
                    {localPages.length === 0 && <p className="text-center py-12 text-zinc-400 font-bold italic">开始新的篇章吧...</p>}
                  </div>
                </SortableContext>
              </DndContext>
              <hr className="border-zinc-200 dark:border-zinc-800" />
              <form onSubmit={(e) => { e.preventDefault(); handleAction(createPage, new FormData(e.currentTarget), '文章创建成功') }} className="space-y-6 pt-2">
                 <h4 className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">+ 新增文章</h4>
                 <input type="hidden" name="bookSlug" value={selectedBookSlug} />
                 <input type="hidden" name="chapterSlug" value={selectedChapterSlug || ''} />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input name="title" placeholder="文章标题" className="h-14 px-5 border rounded-2xl bg-white dark:bg-zinc-800 outline-none shadow-sm" required />
                    <input name="filename" placeholder="文件名 (Slug)" className="h-14 px-5 border rounded-2xl bg-white dark:bg-zinc-800 outline-none shadow-sm" required />
                 </div>
                 <button type="submit" className="w-full h-14 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-2xl font-black shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all">立即发表</button>
              </form>
           </div>
        </div>
      </div>

      {editingMeta && <MetadataModal type={editingMeta.type} item={editingMeta.item} path={editingMeta.path} onClose={() => setEditingMeta(null)} />}

      {movingPage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-[32px] shadow-2xl max-w-md w-full p-10 space-y-8 animate-in zoom-in-95 border dark:border-zinc-800">
             <div className="flex items-center justify-between"><h3 className="text-2xl font-black tracking-tighter">移动位置</h3><button onClick={() => setMovingPage(null)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-all"><Icons.close className="w-6 h-6" /></button></div>
             <form onSubmit={(e) => { e.preventDefault(); handleMove(e) }} className="space-y-6">
               <input type="hidden" name="currentPath" value={movingPage} />
               <div className="space-y-4">
                 <div><label className="text-[10px] font-black uppercase text-zinc-400 ml-1">目标书籍</label><select name="targetBook" value={targetBookInModal} onChange={(e) => setTargetBookInModal(e.target.value)} className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 font-bold outline-none mt-1">{books.map(b => <option key={b.slug} value={b.slug}>{b.title}</option>)}</select></div>
                 <div><label className="text-[10px] font-black uppercase text-zinc-400 ml-1">目标章节</label><select name="targetChapter" className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 font-bold outline-none mt-1"><option value="">根目录</option>{getChaptersForBook(targetBookInModal).map((chapter: any) => (<option key={chapter.slug} value={chapter.slug}>{chapter.title}</option>))}</select></div>
                 <div><label className="text-[10px] font-black uppercase text-zinc-400 ml-1">重命名</label><input name="targetFilename" defaultValue={movingPage.split('/').pop()} className="w-full h-14 px-5 border rounded-2xl bg-zinc-50 dark:bg-zinc-800 font-bold outline-none mt-1" required /></div>
               </div>
               <button type="submit" className="w-full h-14 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white rounded-2xl font-black shadow-xl transition-all">确认搬迁</button>
             </form>
          </div>
        </div>
      )}

      {deletingPath && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 rounded-[32px] shadow-2xl max-w-sm w-full p-10 space-y-6 animate-in zoom-in-95 border dark:border-zinc-800 text-center">
             <div className="w-20 h-20 bg-red-50 dark:bg-red-950/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><Icons.trash className="w-10 h-10" /></div>
             <div className="space-y-2"><h3 className="text-2xl font-black tracking-tighter">确认删除？</h3><p className="text-zinc-500 text-sm font-medium">此操作无法撤销。</p></div>
             <div className="flex flex-col gap-3 pt-4"><button onClick={handleDelete} className="w-full py-4 bg-red-500 text-white rounded-2xl font-black shadow-lg shadow-red-500/20 hover:bg-red-600 transition-all">确认永久删除</button><button onClick={() => setDeletingPath(null)} className="w-full py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-2xl font-black transition-all">取消</button></div>
          </div>
        </div>
      )}
    </div>
  )
}