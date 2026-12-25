import { auth, clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { workspaceOwnerSelect } from "./billing";

// 权限校验：判断当前登录用户是否有权访问指定的工作区。
// 规则：个人工作区仅创建者本人可访问；组织工作区对该组织的全体成员开放。
export async function canAccessWorkspace(workspaceId: string) {
    const {userId, orgId} = await auth()
    if(!userId) return false

    const workspace = await prisma.workspace.findUnique({
        where: {
            id: workspaceId
        },
        select: workspaceOwnerSelect
    })
    if(!workspace) return false

    // 1. 个人工作区（无 clerkOrgId）：只有创建者本人可进
    if (!workspace.clerkOrgId) return workspace.creator.clerkId === userId;
    // 2. 组织工作区且正好属于当前顶部切换器选中的组织：直接放行
    if (workspace.clerkOrgId === orgId) return true;

    // 3. 当前会话只知道激活的组织，如果用户直接点开了自己所在的另一个组织的链接，则查询其全部组织成员列表兜底验证
    const clerk = await clerkClient()
    const { data: memberships } = await clerk.users.getOrganizationMembershipList({ userId, limit: 100 });
    return memberships.some((m) => m.organization.id === workspace.clerkOrgId);
}