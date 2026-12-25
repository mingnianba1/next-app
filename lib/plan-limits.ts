// 免费版额度限制与升级弹窗提示文案，供服务端校验和客户端 UI 共用。
// 付费版额度来自 Clerk 套餐的 Feature 配置（详见 lib/billing.ts）。

export const FREE_WORKSPACE_LIMIT = 3;
export const FREE_MONTHLY_PROMPTS = 20;

// 本月 AI 提问次数用尽时，/api/agent 接口返回的错误标识。
export const PROMPT_LIMIT_ERROR = "prompt_limit_reached";

export const UPGRADE_REASONS = {
  prompts: {
    title: "You're out of agent prompts",
    description: "This workspace's plan has used all its prompts for this month. Upgrade for more.",
  },
  workspaces: {
    title: `You've reached ${FREE_WORKSPACE_LIMIT} workspaces`,
    description: `The free plan includes ${FREE_WORKSPACE_LIMIT} workspaces. Upgrade for unlimited workspaces.`,
  },
  sharing: {
    title: "Public links are a paid feature",
    description: "Upgrade to share a read-only link to this workspace with anyone.",
  },
  pdfExport: {
    title: "PDF export is a paid feature",
    description: "Upgrade to export this workspace's doc and canvas as PDFs.",
  },
};

export type LimitError = keyof typeof UPGRADE_REASONS;
