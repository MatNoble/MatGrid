export interface TreeNode {
  title: string
  url: string
  items: TreeNode[]
  order: number
  label?: string
}

// 辅助类型：符合 Velite Doc 的最小子集
interface DocMinimal {
  slug: string
  permalink: string
  title: string
  order: number
}

export function buildTree(docs: DocMinimal[]): TreeNode[] {
  const root: TreeNode[] = []
  const map: Record<string, TreeNode> = {}

  // 1. 预处理：按 slug 排序（作为基础顺序）
  const sortedDocs = [...docs].sort((a, b) => a.slug.localeCompare(b.slug))

  sortedDocs.forEach(doc => {
    const parts = doc.slug.split('/')
    let currentPath = ''

    parts.forEach((part, index) => {
      const isLast = index === parts.length - 1
      const parentPath = currentPath
      currentPath = currentPath ? `${currentPath}/${part}` : part
      
      if (!map[currentPath]) {
        const node: TreeNode = {
          title: isLast ? doc.title : formatTitle(part),
          url: isLast ? doc.permalink : '#',
          order: isLast ? doc.order : 999, // 文件夹节点默认给个大权重，如果有 index 页会后续修正
          items: []
        }
        
        map[currentPath] = node

        if (index === 0) {
          root.push(node)
        } else {
          const parent = map[parentPath]
          if (parent) parent.items.push(node)
        }
      } else if (isLast) {
         // 如果是具体的 index.mdx，它定义了文件夹节点的权重和标题
         map[currentPath].title = doc.title
         map[currentPath].url = doc.permalink
         map[currentPath].order = doc.order
      }
    })
  })

  // 2. 递归对整棵树进行排序
  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      // 优先按 order 排序
      if (a.order !== b.order) return a.order - b.order
      // 如果 order 相同，按 title 排序
      return a.title.localeCompare(b.title)
    })
    nodes.forEach(node => {
      if (node.items.length > 0) sortNodes(node.items)
    })
  }

  sortNodes(root)
  return root
}

function formatTitle(slugPart: string) {
  return slugPart.replace(/^\d+-/, '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}