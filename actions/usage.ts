"use server";

import { auth } from "@clerk/nextjs/server";
import { getPromptUsage } from "@/lib/billing";

// 查询顶部导航栏展示所需的本月 AI 提问用量：如果当前选中了组织则查该组织，否则查个人账号。
export async function getActivePromptUsage() {
  const { userId, orgId } = await auth();
  if (!userId) return null;
  return getPromptUsage(orgId ?? userId);
}
