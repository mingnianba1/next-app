import { WorkspaceCard, type WorkspaceCardData } from "@/components/WorkspaceCard";

// 仪表盘最近工作区网格列表：小屏 2 列、大屏 4 列展示，并在卡片左下角显示当前状态。
export function RecentWorkspaces({ workspaces }: { workspaces: WorkspaceCardData[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {workspaces.map((workspace) => (
        <WorkspaceCard key={workspace.id} workspace={workspace} showStatus />
      ))}
    </div>
  );
}
