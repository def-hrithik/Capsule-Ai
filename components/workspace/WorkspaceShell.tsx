"use client";

import * as React from "react";
import { FolderKanban, FolderPlus } from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/shared/AppHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { CapsuleInspector } from "@/components/workspace/CapsuleInspector";
import { ExtractionReview } from "@/components/workspace/ExtractionReview";
import { IngestPanel } from "@/components/workspace/IngestPanel";
import { ProjectList } from "@/components/workspace/ProjectList";
import { ProjectOverview } from "@/components/workspace/ProjectOverview";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buildContextCapsule } from "@/lib/capsuleMarkdown";
import { capsuleApi } from "@/services/capsuleApi";
import type {
  ActivityEntry,
  Capsule,
  CapsuleVersion,
  Conversation,
  CreateProjectRequest,
  IngestRequest,
  Job,
  Memory,
  MemoryPatch,
  ProjectWithCounts,
  UpdateProjectRequest,
  VersionSummary,
} from "@/types/capsule";

type Stage =
  | "idle"
  | "ingesting"
  | "ingested"
  | "extracting"
  | "reviewing"
  | "saving"
  | "saved";

type CenterTab = "overview" | "ingest" | "review" | "capsule";

interface WorkspaceState {
  stage: Stage;
  isLoading: boolean;
  loadError: string | null;
  projects: ProjectWithCounts[];
  selectedProjectId: string | null;
  conversations: Conversation[];
  activeConversation: Conversation | null;
  memories: Memory[];
  capsules: Capsule[];
  versions: VersionSummary[];
  activeVersion: CapsuleVersion | null;
  activities: ActivityEntry[];
  job: Job | null;
  extractionError: string | null;
  saveError: string | null;
  centerTab: CenterTab;
  hasUnsavedEdits: boolean;
}

type WorkspaceAction =
  | { type: "load_start" }
  | {
      type: "load_projects_done";
      projects: ProjectWithCounts[];
      selectedProjectId: string | null;
    }
  | { type: "load_error"; message: string }
  | {
      type: "load_project_data_done";
      conversations: Conversation[];
      memories: Memory[];
      capsules: Capsule[];
      versions: VersionSummary[];
      activeVersion: CapsuleVersion | null;
      activities: ActivityEntry[];
    }
  | { type: "select_project"; projectId: string }
  | { type: "set_tab"; tab: CenterTab }
  | { type: "set_unsaved"; dirty: boolean }
  | { type: "ingest_start" }
  | { type: "ingest_done"; conversation: Conversation; duplicate: boolean }
  | { type: "ingest_error" }
  | { type: "extract_start"; job: Job }
  | { type: "extract_tick"; job: Job }
  | { type: "extract_failed"; message: string; job: Job | null }
  | { type: "save_start" }
  | { type: "save_done"; capsule: Capsule; version: CapsuleVersion }
  | { type: "save_error"; message: string }
  | { type: "set_active_version"; version: CapsuleVersion };

const initialState: WorkspaceState = {
  stage: "idle",
  isLoading: true,
  loadError: null,
  projects: [],
  selectedProjectId: null,
  conversations: [],
  activeConversation: null,
  memories: [],
  capsules: [],
  versions: [],
  activeVersion: null,
  activities: [],
  job: null,
  extractionError: null,
  saveError: null,
  centerTab: "overview",
  hasUnsavedEdits: false,
};

function reducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case "load_start":
      return { ...state, isLoading: true, loadError: null };
    case "load_projects_done":
      return {
        ...state,
        isLoading: false,
        projects: action.projects,
        selectedProjectId: action.selectedProjectId,
      };
    case "load_error":
      return { ...state, isLoading: false, loadError: action.message };
    case "load_project_data_done":
      return {
        ...state,
        isLoading: false,
        conversations: action.conversations,
        memories: action.memories,
        capsules: action.capsules,
        versions: action.versions,
        activeVersion: action.activeVersion,
        activities: action.activities,
      };
    case "select_project":
      return {
        ...state,
        selectedProjectId: action.projectId,
        activeConversation: null,
        job: null,
        extractionError: null,
        saveError: null,
        hasUnsavedEdits: false,
        stage: "idle",
        centerTab: "overview",
      };
    case "set_tab":
      return { ...state, centerTab: action.tab };
    case "set_unsaved":
      return { ...state, hasUnsavedEdits: action.dirty };
    case "ingest_start":
      return { ...state, stage: "ingesting", extractionError: null };
    case "ingest_done":
      return {
        ...state,
        stage: "ingested",
        activeConversation: action.conversation,
      };
    case "ingest_error":
      return { ...state, stage: "idle" };
    case "extract_start":
      return {
        ...state,
        stage: "extracting",
        job: action.job,
        extractionError: null,
        centerTab: "ingest",
      };
    case "extract_tick":
      return {
        ...state,
        stage:
          action.job.status === "succeeded" ? "reviewing" : "extracting",
        job: action.job,
      };
    case "extract_failed":
      return {
        ...state,
        stage: "ingested",
        job: action.job,
        extractionError: action.message,
      };
    case "save_start":
      return { ...state, stage: "saving", saveError: null };
    case "save_done":
      return {
        ...state,
        stage: "saved",
        saveError: null,
        activeVersion: action.version,
      };
    case "save_error":
      return { ...state, stage: "reviewing", saveError: action.message };
    case "set_active_version":
      return { ...state, activeVersion: action.version };
    default:
      return state;
  }
}

export function WorkspaceShell() {
  const [state, dispatch] = React.useReducer(reducer, initialState);
  const [projectDrawerOpen, setProjectDrawerOpen] = React.useState(false);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [pendingProjectSwitch, setPendingProjectSwitch] = React.useState<
    string | null
  >(null);

  const loadProjectDetail = React.useCallback(async (projectId: string) => {
    const [convPage, memPage, capPage, activities] = await Promise.all([
      capsuleApi.listConversations(projectId),
      capsuleApi.listMemories(projectId, { status: "all" }),
      capsuleApi.listCapsules(projectId),
      capsuleApi.listActivity(projectId),
    ]);

    const mainCapsule = capPage.items[0] ?? null;
    let versions: VersionSummary[] = [];
    let activeVersion: CapsuleVersion | null = null;

    if (mainCapsule && mainCapsule.latest_version > 0) {
      const [verPage, latestRes] = await Promise.all([
        capsuleApi.listVersions(mainCapsule.id),
        capsuleApi.getCapsule(mainCapsule.id, mainCapsule.latest_version),
      ]);
      versions = verPage.items;
      activeVersion = latestRes.version;
    }

    dispatch({
      type: "load_project_data_done",
      conversations: convPage.items,
      memories: memPage.items,
      capsules: capPage.items,
      versions,
      activeVersion,
      activities,
    });
  }, []);

  const loadAll = React.useCallback(
    async (preferredProjectId?: string) => {
      dispatch({ type: "load_start" });
      try {
        const page = await capsuleApi.listProjects();
        const targetId =
          preferredProjectId &&
          page.items.some((p) => p.id === preferredProjectId)
            ? preferredProjectId
            : (page.items[0]?.id ?? null);

        if (targetId) {
          await loadProjectDetail(targetId);
        }

        dispatch({
          type: "load_projects_done",
          projects: page.items,
          selectedProjectId: targetId,
        });
      } catch (err) {
        dispatch({
          type: "load_error",
          message:
            err instanceof Error ? err.message : "Failed to load workspace.",
        });
      }
    },
    [loadProjectDetail]
  );

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Warn on tab close / reload when project context edits are unsaved
  React.useEffect(() => {
    if (!state.hasUnsavedEdits) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [state.hasUnsavedEdits]);

  const selectedProject = React.useMemo(
    () =>
      state.projects.find((p) => p.id === state.selectedProjectId) ?? null,
    [state.projects, state.selectedProjectId]
  );

  const mainCapsule = state.capsules[0] ?? null;

  const draftPayload = React.useMemo(() => {
    if (!selectedProject) {
      return buildContextCapsule(
        {
          name: "Untitled",
          goal: "",
          constraints: [],
          open_questions: [],
          workflow_intent: "",
        },
        []
      );
    }
    return buildContextCapsule(selectedProject, state.memories);
  }, [selectedProject, state.memories]);

  const handleSelectProject = async (projectId: string) => {
    if (projectId === state.selectedProjectId) {
      setProjectDrawerOpen(false);
      return;
    }
    if (state.hasUnsavedEdits) {
      setPendingProjectSwitch(projectId);
      return;
    }
    setProjectDrawerOpen(false);
    dispatch({ type: "select_project", projectId });
    await loadProjectDetail(projectId);
  };

  const handleCreateProject = async (input: CreateProjectRequest) => {
    const created = await capsuleApi.createProject(input);
    toast.success(`Created project "${created.name}"`);
    await loadAll(created.id);
    setProjectDrawerOpen(false);
  };

  const handleIngest = async (input: IngestRequest) => {
    if (!selectedProject) return;
    dispatch({ type: "ingest_start" });
    try {
      const res = await capsuleApi.ingest(selectedProject.id, input);
      dispatch({
        type: "ingest_done",
        conversation: res.conversation,
        duplicate: res.duplicate,
      });
      await loadAll(selectedProject.id);
      toast.success(
        res.duplicate
          ? "Conversation already imported"
          : `Added "${res.conversation.title}"`
      );
    } catch (err) {
      dispatch({ type: "ingest_error" });
      throw err;
    }
  };

  const handleStartExtraction = async (conversationId: string) => {
    if (!selectedProject) return;
    try {
      const startedJob = await capsuleApi.extract(conversationId);
      dispatch({ type: "extract_start", job: startedJob });

      let current = startedJob;
      while (current.status === "queued" || current.status === "running") {
        current = await capsuleApi.getJob(current.id);
        if (current.status === "failed") {
          dispatch({
            type: "extract_failed",
            message: current.error?.message ?? "Extraction failed.",
            job: current,
          });
          toast.error("Extraction failed");
          return;
        }
        dispatch({ type: "extract_tick", job: current });
      }

      await loadAll(selectedProject.id);
      dispatch({ type: "set_tab", tab: "review" });
      toast.success("Extraction complete — review memories");
    } catch (err) {
      dispatch({
        type: "extract_failed",
        message:
          err instanceof Error ? err.message : "Could not run extraction.",
        job: null,
      });
    }
  };

  const handleUpdateProject = async (patch: UpdateProjectRequest) => {
    if (!selectedProject) return;
    await capsuleApi.updateProject(selectedProject.id, patch);
    dispatch({ type: "set_unsaved", dirty: false });
    await loadAll(selectedProject.id);
    toast.success("Saved project context");
  };

  const handleUpdateMemory = async (id: string, patch: MemoryPatch) => {
    if (!selectedProject) return;
    await capsuleApi.updateMemory(id, patch);
    await loadAll(selectedProject.id);
    const label =
      patch.status === "archived"
        ? "Excluded memory"
        : patch.status === "active"
          ? "Restored memory"
          : "Updated memory";
    toast.success(label);
  };

  const handleDeleteMemory = async (id: string) => {
    if (!selectedProject) return;
    await capsuleApi.deleteMemory(id);
    await loadAll(selectedProject.id);
    toast.success("Deleted memory");
  };

  const handleSaveVersion = async () => {
    if (!selectedProject) return;
    dispatch({ type: "save_start" });
    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `key-${Date.now()}`;

      const res = await capsuleApi.createCapsule(
        selectedProject.id,
        {
          capsule_id: mainCapsule?.id ?? null,
          name: mainCapsule?.name ?? "Main",
          base_version: mainCapsule ? mainCapsule.latest_version : null,
          workflow_intent: selectedProject.workflow_intent,
        },
        idempotencyKey
      );
      dispatch({
        type: "save_done",
        capsule: res.capsule,
        version: res.version,
      });
      await loadAll(selectedProject.id);
      toast.success(`Capsule v${res.version.version} saved successfully`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save Capsule version.";
      dispatch({ type: "save_error", message: msg });
      toast.error(msg);
    }
  };

  const handleSelectVersion = async (versionNumber: number) => {
    if (!mainCapsule) return;
    const res = await capsuleApi.getCapsule(mainCapsule.id, versionNumber);
    dispatch({ type: "set_active_version", version: res.version });
  };

  const mobileProjectDrawer = (
    <Sheet open={projectDrawerOpen} onOpenChange={setProjectDrawerOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open projects drawer"
            className="size-11 rounded-[10px] xl:hidden"
          />
        }
      >
        <FolderKanban className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(86vw,19rem)] bg-surface p-4">
        <SheetHeader className="px-0 pb-3">
          <SheetTitle>Projects</SheetTitle>
        </SheetHeader>
        <ProjectList
          projects={state.projects}
          selectedProjectId={state.selectedProjectId}
          onSelectProject={handleSelectProject}
          onCreateProject={handleCreateProject}
        />
      </SheetContent>
    </Sheet>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader leftSlot={mobileProjectDrawer} />

      <main id="main-content" className="flex-1">
        {state.loadError ? (
          <div className="mx-auto max-w-2xl p-6">
            <ErrorState
              message={state.loadError}
              onRetry={() => void loadAll()}
            />
          </div>
        ) : state.isLoading && state.projects.length === 0 ? (
          <div className="mx-auto grid max-w-[1600px] gap-6 p-6 xl:grid-cols-[16rem_minmax(0,1fr)_26rem]">
            <div className="hidden h-96 animate-pulse rounded-[12px] bg-surface-secondary xl:block" />
            <div className="h-96 animate-pulse rounded-[12px] bg-surface-secondary" />
            <div className="hidden h-96 animate-pulse rounded-[12px] bg-surface-secondary xl:block" />
          </div>
        ) : state.projects.length === 0 || !selectedProject ? (
          <div className="mx-auto max-w-lg px-4 py-20">
            <EmptyState
              title="Your project context starts here."
              description="Create a project to organize conversations, decisions and reusable AI context."
              action={
                <Button
                  type="button"
                  onClick={() => setCreateDialogOpen(true)}
                  className="min-h-11 gap-2 rounded-[10px] bg-primary px-5 text-primary-foreground hover:bg-primary-hover"
                >
                  <FolderPlus className="size-4" />
                  <span>Create project</span>
                </Button>
              }
            />
            <div className="hidden">
              <ProjectList
                projects={state.projects}
                selectedProjectId={state.selectedProjectId}
                onSelectProject={handleSelectProject}
                onCreateProject={handleCreateProject}
                isCreateOpen={createDialogOpen}
                onCreateOpenChange={setCreateDialogOpen}
              />
            </div>
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 xl:h-[calc(100dvh-3.5rem)] xl:grid-cols-[16rem_minmax(0,1fr)_26rem] xl:overflow-hidden xl:py-5">
            {/* Left column: Desktop Project Navigation */}
            <aside className="hidden min-h-0 flex-col border-r border-border pr-4 xl:flex">
              <ProjectList
                projects={state.projects}
                selectedProjectId={state.selectedProjectId}
                onSelectProject={handleSelectProject}
                onCreateProject={handleCreateProject}
                isCreateOpen={createDialogOpen}
                onCreateOpenChange={setCreateDialogOpen}
              />
            </aside>

            {/* Center column: Main Workspace Tabs */}
            <section
              aria-label="Workspace workflow"
              className="flex min-h-0 min-w-0 flex-col xl:overflow-y-auto xl:pr-2"
            >
              <Tabs
                value={state.centerTab}
                onValueChange={(val) => {
                  if (
                    val === "overview" ||
                    val === "ingest" ||
                    val === "review" ||
                    val === "capsule"
                  ) {
                    dispatch({ type: "set_tab", tab: val });
                  }
                }}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <TabsList className="grid h-11 w-full grid-cols-4 rounded-[10px] border border-border bg-surface-secondary p-1 sm:w-auto sm:grid-cols-3 xl:grid-cols-3">
                    <TabsTrigger value="overview" className="rounded-[7px] text-xs sm:px-4">
                      Overview
                    </TabsTrigger>
                    <TabsTrigger value="ingest" className="rounded-[7px] text-xs sm:px-4">
                      Ingest
                    </TabsTrigger>
                    <TabsTrigger value="review" className="rounded-[7px] text-xs sm:px-4">
                      Review ({state.memories.filter((m) => m.status === "active").length})
                    </TabsTrigger>
                    <TabsTrigger
                      value="capsule"
                      className="rounded-[7px] text-xs xl:hidden"
                    >
                      Capsule
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="overview">
                  <ProjectOverview
                    project={selectedProject}
                    conversations={state.conversations}
                    latestCapsule={mainCapsule}
                    activities={state.activities}
                    onAddConversation={() =>
                      dispatch({ type: "set_tab", tab: "ingest" })
                    }
                    onOpenReview={() =>
                      dispatch({ type: "set_tab", tab: "review" })
                    }
                    onExtractConversation={(convId) => {
                      const conv =
                        state.conversations.find((c) => c.id === convId) ??
                        null;
                      if (conv) {
                        dispatch({
                          type: "ingest_done",
                          conversation: conv,
                          duplicate: false,
                        });
                      }
                      void handleStartExtraction(convId);
                    }}
                  />
                </TabsContent>

                <TabsContent value="ingest">
                  <IngestPanel
                    activeConversation={state.activeConversation}
                    stage={state.stage}
                    job={state.job}
                    extractionError={state.extractionError}
                    onIngest={handleIngest}
                    onStartExtraction={(convId) =>
                      void handleStartExtraction(convId)
                    }
                  />
                </TabsContent>

                <TabsContent value="review">
                  <ExtractionReview
                    key={`${selectedProject.id}-${selectedProject.updated_at}`}
                    project={selectedProject}
                    memories={state.memories}
                    conversations={state.conversations}
                    isSaving={state.stage === "saving"}
                    onUpdateProject={handleUpdateProject}
                    onUpdateMemory={handleUpdateMemory}
                    onDeleteMemory={handleDeleteMemory}
                    onDirtyChange={(dirty) =>
                      dispatch({ type: "set_unsaved", dirty })
                    }
                    onGoToIngest={() =>
                      dispatch({ type: "set_tab", tab: "ingest" })
                    }
                  />
                </TabsContent>

                {/* Mobile/Tablet Capsule Inspector tab */}
                <TabsContent value="capsule" className="xl:hidden">
                  <CapsuleInspector
                    capsule={mainCapsule}
                    versions={state.versions}
                    activeVersion={state.activeVersion}
                    draftPayload={draftPayload}
                    isSaving={state.stage === "saving"}
                    saveError={state.saveError}
                    onSaveVersion={handleSaveVersion}
                    onSelectVersion={(v) => void handleSelectVersion(v)}
                  />
                </TabsContent>
              </Tabs>
            </section>

            {/* Right column: Desktop Capsule Inspector */}
            <div className="hidden min-h-0 min-w-0 xl:block xl:overflow-y-auto">
              <CapsuleInspector
                capsule={mainCapsule}
                versions={state.versions}
                activeVersion={state.activeVersion}
                draftPayload={draftPayload}
                isSaving={state.stage === "saving"}
                saveError={state.saveError}
                onSaveVersion={handleSaveVersion}
                onSelectVersion={(v) => void handleSelectVersion(v)}
              />
            </div>
          </div>
        )}
      </main>

      {/* Unsaved Edits Guard Dialog */}
      <Dialog
        open={pendingProjectSwitch !== null}
        onOpenChange={(open) => {
          if (!open) setPendingProjectSwitch(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Discard unsaved context edits?</DialogTitle>
            <DialogDescription>
              You have unsaved changes to the project goal, constraints, or
              workflow intent. Switching projects will discard them.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingProjectSwitch(null)}
              className="min-h-11 sm:min-h-9"
            >
              Stay here
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                const nextId = pendingProjectSwitch;
                setPendingProjectSwitch(null);
                setProjectDrawerOpen(false);
                if (nextId) {
                  dispatch({ type: "select_project", projectId: nextId });
                  void loadProjectDetail(nextId);
                }
              }}
              className="min-h-11 sm:min-h-9"
            >
              Discard &amp; switch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
