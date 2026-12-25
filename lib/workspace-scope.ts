import type { Prisma } from "@/lib/generated/prisma/client";
import { auth, clerkClient } from "@clerk/nextjs/server";

// 生成查询工作区的过滤条件：如果选中了组织就查该组织下的工作区，否则只查当前用户的个人工作区（clerkOrgId 为 null）。
export function scopeWhere(orgId: string | null | undefined,userId: string): Prisma.WorkspaceWhereInput {
    return orgId ? { clerkOrgId : orgId} : { clerkOrgId: null, creatorId: userId }
}

// 获取当前上下文的工作区范围（用于仪表盘和看板列表）：返回展示标题（组织名或 "Personal"）以及 Prisma 查询条件 where。
export async function getWorkspaceScope(userId: string) {
    const { orgId } = await auth()
    let orgName = "Personal";
    if(orgId) {
       const clerk = await clerkClient()
       const org = await clerk.organizations.getOrganization({ organizationId: orgId})
       orgName = org.name
    }
    return { orgName, where: scopeWhere(orgId, userId) };
}