"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createWorkspace, updateWorkspace } from "@/actions/workspace";
import { useUpgradeDialog } from "@/components/UpgradeDialog";
import { UPGRADE_REASONS } from "@/lib/plan-limits";
import { useFetch } from "@/hooks/use-fetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type EditableWorkspace = { id: string; name: string; description: string | null };

// 新建或编辑工作区弹窗：不传 workspace 时为新建，传入时为编辑。
// 支持通过 trigger 按钮自触发，也支持外部受控传入 open / onOpenChange（例如卡片右上角的下拉菜单）。
export function WorkspaceDialog({
  workspace,
  trigger,
  open,
  onOpenChange,
}: {
  workspace?: EditableWorkspace;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{workspace ? "Edit workspace" : "Create a workspace"}</DialogTitle>
        </DialogHeader>
        {/* 每次打开弹窗都会重新挂载表单，确保输入框初始值始终同步当前工作区数据。 */}
        <WorkspaceForm workspace={workspace} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function WorkspaceForm({ workspace, onDone }: { workspace?: EditableWorkspace; onDone: () => void }) {
  const [name, setName] = useState(workspace?.name ?? "");
  const [description, setDescription] = useState(workspace?.description ?? "");
  const router = useRouter();
  const { fn: createWorkspaceFn, loading: creating } = useFetch(createWorkspace);
  const { fn: updateWorkspaceFn, loading: updating } = useFetch(updateWorkspace);
  const loading = creating || updating;
  const openUpgrade = useUpgradeDialog();

  const handleSubmit = async () => {
    if (workspace) {
      const updated = await updateWorkspaceFn(workspace.id, name, description);
      if (updated) onDone();
      return;
    }
    const result = await createWorkspaceFn(name, description);
    if (!result) return;
    onDone();
    if ("limit" in result) return openUpgrade(UPGRADE_REASONS[result.limit]);
    router.push(`/workspace/${result.workspace.id}`);
  };

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="workspace-name">Name</Label>
        <Input
          id="workspace-name"
          placeholder="Q1 Marketing Launch"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          autoFocus
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="workspace-description">
          Description <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="workspace-description"
          placeholder="What's this workspace for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>
      <DialogFooter>
        <Button onClick={handleSubmit} disabled={loading || !name.trim()}>
          {loading ? "Saving..." : workspace ? "Save" : "Create"}
        </Button>
      </DialogFooter>
    </>
  );
}
