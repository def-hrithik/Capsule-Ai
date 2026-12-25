import type { Metadata } from "next";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export const metadata: Metadata = {
  title: "Workspace",
  description:
    "Manage AI project conversations, review extracted memories, and save immutable Context Capsules.",
};

export default function WorkspacePage() {
  return <WorkspaceShell />;
}
