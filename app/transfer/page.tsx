import * as React from "react";
import type { Metadata } from "next";
import { TransferView } from "@/components/transfer/TransferView";

export const metadata: Metadata = {
  title: "Transfer",
  description:
    "Prepare a task-scoped Context Capsule handoff prompt for another AI workflow.",
};

export default function TransferPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] p-6">
          <div className="h-96 animate-pulse rounded-[12px] bg-surface-secondary" />
        </div>
      }
    >
      <TransferView />
    </React.Suspense>
  );
}
