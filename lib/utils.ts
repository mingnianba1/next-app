export { cn } from "cn"

// 输入框快捷键处理：直接按 Enter 提交，按 Shift + Enter 正常换行。
export function submitOnEnter(submit: () => void) {
  return (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" || e.shiftKey) return
    e.preventDefault()
    submit()
  }
}

const CURSOR_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#ec4899", "#eab308", "#14b8a6", "#ef4444"]

// 根据 userId 计算稳定的哈希颜色，确保同一用户在多标签页、文档与画布中的协作光标颜色始终一致。
export function colorForUser(userId: string) {
  let hash = 0
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return CURSOR_COLORS[Math.abs(hash) % CURSOR_COLORS.length]
}
