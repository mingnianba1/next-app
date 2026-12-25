import Image from "next/image";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { WorkspaceStatus } from "@/lib/generated/prisma/enums";
import { statusTitle } from "@/lib/workspace-status";

export type WorkspaceCardData = {
  id: string;
  name: string;
  description: string | null;
  status: WorkspaceStatus;
  lastActivity: Date;
  creator: { name: string | null; imageUrl: string | null };
};

// 看板与仪表盘最近列表共用的工作区卡片：显示标题、描述和底部信息栏（左侧为最近活跃时间，右侧为创建者头像）。
// actions 渲染在右上角操作区；showStatus 为 true 时附带状态列名称（看板里本身已有列标题，无需重复显示）。
export function WorkspaceCard({
  workspace,
  showStatus = false,
  highlighted = false,
  actions,
}: {
  workspace: WorkspaceCardData;
  showStatus?: boolean;
  highlighted?: boolean;
  actions?: React.ReactNode;
}) {
  return (
    <div
      className={`group relative flex h-36 flex-col gap-1 rounded-md bg-muted p-3.5 shadow-sm shadow-black/40 ring-1 transition-colors hover:bg-secondary ${
        highlighted ? "shadow-lg ring-primary/60" : "ring-white/6"
      }`}
    >
      {/* 利用 after:inset-0 让链接铺满整张卡片，同时避免把右上角的 actions 按钮嵌套进 <a> 标签里。 */}
      <Link
        href={`/workspace/${workspace.id}`}
        draggable={false}
        className="line-clamp-2 pr-7 text-sm leading-snug font-medium after:absolute after:inset-0"
      >
        {workspace.name}
      </Link>
      {workspace.description && (
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{workspace.description}</p>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        {/* 相对时间（如“2 分钟前”）在服务端和浏览器渲染之间可能差一分钟，加 suppressHydrationWarning 避免水合警告。 */}
        <span className="flex min-w-0 items-center gap-1.5" suppressHydrationWarning>
          <LayoutGrid className="size-3.5 shrink-0 text-primary" />
          <span className="truncate" suppressHydrationWarning>
            {showStatus && `${statusTitle(workspace.status)} · `}
            {formatDistanceToNow(workspace.lastActivity, { addSuffix: true })}
          </span>
        </span>
        <CreatorAvatar creator={workspace.creator} />
      </div>

      {actions}
    </div>
  );
}

function CreatorAvatar({ creator }: { creator: WorkspaceCardData["creator"] }) {
  const name = creator.name ?? "Unknown";
  return creator.imageUrl ? (
    <Image src={creator.imageUrl} alt={name} title={name} width={20} height={20} className="size-5 shrink-0 rounded-full" />
  ) : (
    <span
      title={name}
      className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-medium text-foreground"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
