"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import checkUser from "@/actions/check-user";
import { canAccessWorkspace } from "@/lib/workspace-access";
import { scopeWhere } from "@/lib/workspace-scope";
import { prisma } from "@/lib/prisma";
import { WorkspaceStatus } from "@/lib/generated/prisma/enums";
import { getEntitlements, getWorkspaceOwnerId, workspaceOwnerSelect } from "@/lib/billing";
import { FREE_WORKSPACE_LIMIT, type LimitError } from "@/lib/plan-limits";

// 工作区同时展示在仪表盘（最近列表）和看板页面，变更后统一刷新两处缓存。
function revalidateWorkspaceLists() {
  revalidatePath("/dashboard");
  revalidatePath("/workspaces");
}

// 每个工作区都严格配对 1 份文档（Doc）和 1 张画布（Canvas），在创建工作区时嵌套一并入库。
// 超出套餐额度时通过返回值返回而不是抛异常，避免 Next.js 生产环境隐藏异常信息。
export async function createWorkspace(
  name: string,
  description?: string
): Promise<{ workspace: { id: string } } | { limit: LimitError }> {
  const user = await checkUser();
  if (!user) throw new Error("Not signed in");

  const trimmedName = name.trim();
  if (!trimmedName) throw new Error("Workspace name is required");

  // 归属于当前激活的组织；未选中组织时创建为个人工作区。
  const { orgId } = await auth();
  const scope = scopeWhere(orgId, user.id);

  const { unlimitedWorkspaces } = await getEntitlements(orgId ?? user.clerkId);
  if (!unlimitedWorkspaces && (await prisma.workspace.count({ where: scope })) >= FREE_WORKSPACE_LIMIT) {
    return { limit: "workspaces" };
  }

  // 新建的工作区默认排在 Planning 列的最顶部。
  const top = await prisma.workspace.findFirst({
    where: { status: "PLANNING", ...scope },
    orderBy: { position: "asc" },
    select: { position: true },
  });

  const workspace = await prisma.workspace.create({
    data: {
      name: trimmedName,
      description: description?.trim() || null,
      creatorId: user.id,
      clerkOrgId: orgId ?? null,
      position: top ? top.position - 1 : 0,
      doc: { create: {} },
      canvas: { create: {} },
    },
  });

  revalidateWorkspaceLists();
  return { workspace: { id: workspace.id } };
}

// 更新工作区名称和描述；description 传 undefined 时保持原描述不变（如顶部行内重命名只传 name）。
export async function updateWorkspace(workspaceId: string, name: string, description?: string) {
  if (!(await canAccessWorkspace(workspaceId))) throw new Error("Workspace not found");

  const trimmedName = name.trim();
  if (!trimmedName) throw new Error("Workspace name is required");

  const workspace = await prisma.workspace.update({
    where: { id: workspaceId },
    data: {
      name: trimmedName,
      ...(description !== undefined && { description: description.trim() || null }),
    },
  });

  revalidateWorkspaceLists();
  revalidatePath(`/workspace/${workspaceId}`);
  return workspace;
}

// 组织内所有成员都能打开编辑工作区，但只有创建者本人或组织管理员才能删除。
export async function deleteWorkspace(workspaceId: string) {
  const { userId, orgId, orgRole } = await auth();
  if (!userId || !(await canAccessWorkspace(workspaceId))) throw new Error("Workspace not found");

  const workspace = await prisma.workspace.findUniqueOrThrow({
    where: { id: workspaceId },
    select: workspaceOwnerSelect,
  });
  const isCreator = workspace.creator.clerkId === userId;
  // orgRole 仅代表当前激活组织的角色，因此必须同时匹配 workspace.clerkOrgId === orgId。
  const isOrgAdmin = orgRole === "org:admin" && workspace.clerkOrgId === orgId;
  if (!isCreator && !isOrgAdmin) {
    throw new Error("Only the creator or an org admin can delete this workspace");
  }

  // 删除工作区时关联的 Doc 和 Canvas 会级联删除；AgentPrompt 用量记录保留，防止删工作区重置额度。
  await prisma.workspace.delete({ where: { id: workspaceId } });
  revalidateWorkspaceLists();
}

// 看板拖拽卡片松手后调用：前端已做乐观更新移动卡片，因此这里不触发 revalidatePath。
export async function moveWorkspace(workspaceId: string, status: WorkspaceStatus, position: number) {
  if (!Object.values(WorkspaceStatus).includes(status) || !Number.isFinite(position)) {
    throw new Error("Invalid move");
  }
  if (!(await canAccessWorkspace(workspaceId))) throw new Error("Workspace not found");

  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { status, position },
  });
}

// 开启分享时会生成全新的随机 token，避免重新开启后旧链接复活；重置链接同理会让旧链接立即失效。
export async function setWorkspaceSharing(
  workspaceId: string,
  enabled: boolean
): Promise<{ shareToken: string | null } | { limit: LimitError }> {
  if (!(await canAccessWorkspace(workspaceId))) throw new Error("Workspace not found");

  if (enabled && !(await getEntitlements(await getWorkspaceOwnerId(workspaceId))).publicSharing) {
    return { limit: "sharing" };
  }

  const { shareToken } = await prisma.workspace.update({
    where: { id: workspaceId },
    data: { shareToken: enabled ? randomBytes(24).toString("base64url") : null },
    select: { shareToken: true },
  });

  revalidatePath(`/workspace/${workspaceId}`);
  return { shareToken };
}
