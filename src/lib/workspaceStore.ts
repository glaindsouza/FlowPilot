
export type Project = {
  id: string;
  name: string;
  createdAt: string;
};

export type Task = {
  id: string;
  name: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "completed";
  projectId?: string;
  createdAt: string;
};

export type Activity = {
  id: string;
  message: string;
  createdAt: string;
};

export type WorkspaceData = {
  projects: Project[];
  tasks: Task[];
  activities: Activity[];
};

const STORAGE_KEY = "flowpilot_workspace";

const emptyWorkspace: WorkspaceData = {
  projects: [],
  tasks: [],
  activities: [],
};

export function loadWorkspace(): WorkspaceData {
  if (typeof window === "undefined") {
    return emptyWorkspace;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return emptyWorkspace;
    }

    return JSON.parse(saved) as WorkspaceData;
  } catch {
    return emptyWorkspace;
  }
}

export function saveWorkspace(data: WorkspaceData): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}

export function createProject(name: string): Project {
  const workspace = loadWorkspace();

  const project: Project = {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
  };

  workspace.projects.push(project);

  workspace.activities.unshift({
    id: crypto.randomUUID(),
    message: `Created project "${name}"`,
    createdAt: new Date().toISOString(),
  });

  saveWorkspace(workspace);

  return project;
}

export function addTask(
  name: string,
  priority: "high" | "medium" | "low",
  projectId?: string,
): Task {
  const workspace = loadWorkspace();

  const task: Task = {
    id: crypto.randomUUID(),
    name,
    priority,
    status: "pending",
    projectId,
    createdAt: new Date().toISOString(),
  };

  workspace.tasks.push(task);

  workspace.activities.unshift({
    id: crypto.randomUUID(),
    message: `Added ${priority}-priority task "${name}"`,
    createdAt: new Date().toISOString(),
  });

  saveWorkspace(workspace);

  return task;
}

export function completeTask(name: string): boolean {
  const workspace = loadWorkspace();

  const task = workspace.tasks.find(
    (item) =>
      item.name.toLowerCase() === name.toLowerCase() &&
      item.status === "pending",
  );

  if (!task) {
    return false;
  }

  task.status = "completed";

  workspace.activities.unshift({
    id: crypto.randomUUID(),
    message: `Completed task "${task.name}"`,
    createdAt: new Date().toISOString(),
  });

  saveWorkspace(workspace);

  return true;
}

export function getPendingTasks(): Task[] {
  return loadWorkspace().tasks.filter(
    (task) => task.status === "pending",
  );
}
