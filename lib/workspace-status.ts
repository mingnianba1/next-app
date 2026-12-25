import { max } from "date-fns";
import type { WorkspaceStatus } from "@/lib/generated/prisma/enums";

// 看板状态列顺序定义，供看板页面和最近工作区卡片共用。
export const WORKSPACE_STATUSES: { status: WorkspaceStatus; title: string }[] = [
  { status: "PLANNING", title: "Planning" },
  { status: "IN_PROGRESS", title: "In progress" },
  { status: "IN_REVIEW", title: "In review" },
  { status: "DONE", title: "Done" },
];

// 根据状态枚举值返回对应的展示标题。
export function statusTitle(status: WorkspaceStatus) {
  return WORKSPACE_STATUSES.find((s) => s.status === status)?.title ?? status;
}

// 每张工作区卡片所需的 Prisma 查询字段（包含 withLastActivity 计算活跃时间需要的 doc / canvas 更新时间）。
export const workspaceCardSelect = {
  id: true,
  name: true,
  description: true,
  status: true,
  updatedAt: true,
  creator: { select: { name: true, imageUrl: true } },
  doc: { select: { updatedAt: true } },
  canvas: { select: { updatedAt: true } },
} as const;

type Dated = { updatedAt: Date } | null;

// 工作区自身的 updatedAt 只在重命名或移动状态时更新，因此真实的最近活跃时间还要综合 doc 文档和 canvas 画布的修改时间取最大值。
export function withLastActivity<T extends { updatedAt: Date; doc: Dated; canvas: Dated }>(workspace: T) {
  const lastActivity = max([workspace.updatedAt, workspace.doc?.updatedAt ?? 0, workspace.canvas?.updatedAt ?? 0]);
  return { ...workspace, lastActivity };
}
