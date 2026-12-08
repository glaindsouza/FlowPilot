
import type { Intent } from "./intentEngine";
import {
  createProject,
  addTask,
  completeTask,
  getPendingTasks,
  loadWorkspace,
} from "./workspaceStore";
import {
  checkPermission,
  type UserRole,
} from "./permissions";

export type ExecutionResult = {
  success: boolean;
  message: string;
  details: string[];
  errorCode?: string;
  recoverySuggestion?: string;
};

export function executeIntent(
  intent: Intent,
  role: UserRole = "editor",
): ExecutionResult {
  // Validate permissions before executing any action.
  const allowed = checkPermission(role, intent.action);

  if (!allowed) {
    return {
      success: false,
      errorCode: "PERMISSION_DENIED",
      message: `Permission denied. The ${role} role cannot perform this action.`,
      details: [
        `Requested action: ${intent.action}`,
        `Current role: ${role}`,
      ],
      recoverySuggestion:
        "Switch to an Admin or Editor role, or contact an administrator for access.",
    };
  }

  switch (intent.action) {
    
case "CREATE_PROJECT": {
  if (!intent.projectName.trim()) {
    return {
      success: false,
      errorCode: "INVALID_PROJECT_NAME",
      message: "Project name cannot be empty.",
      details: [],
      recoverySuggestion:
        "Enter a valid project name and try again.",
    };
  }

  const workspace = loadWorkspace();

  const existingProject = workspace.projects.find(
    (project) =>
      project.name.trim().toLowerCase() ===
      intent.projectName.trim().toLowerCase(),
  );

  if (existingProject) {
    return {
      success: false,
      errorCode: "DUPLICATE_PROJECT",
      message: `A project named "${existingProject.name}" already exists.`,
      details: [
        "The requested project name is already in use.",
        `Existing project: ${existingProject.name}`,
      ],
      recoverySuggestion:
        "Choose a different project name or open the existing project.",
    };
  }

  const project = createProject(intent.projectName.trim());

  return {
    success: true,
    message: `Project "${project.name}" created successfully!`,
    details: [
      "Action: Create project",
      `Project: ${project.name}`,
    ],
  };
}


    case "ADD_TASK": {
      if (!intent.taskName.trim()) {
        return {
          success: false,
          errorCode: "INVALID_TASK_NAME",
          message: "Task name cannot be empty.",
          details: [],
          recoverySuggestion:
            "Enter a valid task name and try again.",
        };
      }

      const task = addTask(intent.taskName, intent.priority);

      return {
        success: true,
        message: `Task "${task.name}" added successfully!`,
        details: [
          "Action: Add task",
          `Task: ${task.name}`,
          `Priority: ${task.priority}`,
        ],
      };
    }
   
case "CREATE_PROJECT_AND_ADD_TASK": {
  // Validate both inputs before making any changes.
  if (!intent.projectName.trim()) {
    return {
      success: false,
      errorCode: "INVALID_PROJECT_NAME",
      message: "Project name cannot be empty.",
      details: [],
      recoverySuggestion:
        "Enter a valid project name and try again.",
    };
  }

  if (!intent.taskName.trim()) {
    return {
      success: false,
      errorCode: "INVALID_TASK_NAME",
      message: "Task name cannot be empty.",
      details: [],
      recoverySuggestion:
        "Enter a valid task name and try again.",
    };
  }

  // Check whether the project already exists.
  const workspace = loadWorkspace();

  const existingProject = workspace.projects.find(
    (project) =>
      project.name.trim().toLowerCase() ===
      intent.projectName.trim().toLowerCase(),
  );

  if (existingProject) {
    return {
      success: false,
      errorCode: "DUPLICATE_PROJECT",
      message: `A project named "${existingProject.name}" already exists.`,
      details: [
        "The requested project name is already in use.",
        `Existing project: ${existingProject.name}`,
        "No project or task was created.",
      ],
      recoverySuggestion:
        "Choose a different project name and try again.",
    };
  }

  // Create the project.
  const project = createProject(intent.projectName.trim());

  // Add and link the task.
  const task = addTask(
    intent.taskName.trim(),
    intent.priority,
    project.id,
  );

  return {
    success: true,
    message: `Project "${project.name}" created and task "${task.name}" added successfully!`,
    details: [
      "Action: Create project and add task",
      `Project: ${project.name}`,
      `Task: ${task.name}`,
      `Priority: ${task.priority}`,
      "Task linked to the newly created project.",
    ],
  };
}


case "ADD_TASK_TO_PROJECT": {
  if (!intent.projectName.trim()) {
    return {
      success: false,
      errorCode: "INVALID_PROJECT_NAME",
      message: "Project name cannot be empty.",
      details: [],
      recoverySuggestion: "Enter a valid project name and try again.",
    };
  }

  if (!intent.taskName.trim()) {
    return {
      success: false,
      errorCode: "INVALID_TASK_NAME",
      message: "Task name cannot be empty.",
      details: [],
      recoverySuggestion: "Enter a valid task name and try again.",
    };
  }

  const workspace = loadWorkspace();

  const project = workspace.projects.find(
    (item) =>
      item.name.toLowerCase() === intent.projectName.trim().toLowerCase(),
  );

  if (!project) {
    return {
      success: false,
      errorCode: "PROJECT_NOT_FOUND",
      message: `Could not find a project named "${intent.projectName}".`,
      details: [
        "The requested project does not exist.",
        "Check the Projects page for available project names.",
      ],
      recoverySuggestion:
        "Use the exact name of an existing project and try again.",
    };
  }

  const task = addTask(
    intent.taskName,
    intent.priority,
    project.id,
  );

  return {
    success: true,
    message: `Task "${task.name}" added to project "${project.name}" successfully!`,
    details: [
      "Action: Add task to existing project",
      `Project: ${project.name}`,
      `Task: ${task.name}`,
      `Priority: ${task.priority}`,
      "Task linked to the selected project.",
    ],
  };
}

    case "SHOW_PENDING_TASKS": {
      const tasks = getPendingTasks();

      return {
        success: true,
        message: `You have ${tasks.length} pending task(s).`,
        details: tasks.length
          ? tasks.map(
              (task) => `${task.name} (${task.priority} priority)`,
            )
          : ["No pending tasks found."],
        recoverySuggestion: tasks.length
          ? undefined
          : "Add a new task to your workspace if you have work to track.",
      };
    }

    case "COMPLETE_TASK": {
      const completed = completeTask(intent.taskName);

      if (!completed) {
        return {
          success: false,
          errorCode: "TASK_NOT_FOUND",
          message: `Could not find a pending task named "${intent.taskName}".`,
          details: [
            "The requested task may not exist.",
            "It may already be completed.",
          ],
          recoverySuggestion:
            "Check the Tasks page for the exact task name, then try again.",
        };
      }

      return {
        success: true,
        message: `Task "${intent.taskName}" marked as completed!`,
        details: [
          "Action: Complete task",
          `Task: ${intent.taskName}`,
        ],
      };
    }

    case "PROJECT_SUMMARY": {
      const workspace = loadWorkspace();

      const pending = workspace.tasks.filter(
        (task) => task.status === "pending",
      ).length;

      const completed = workspace.tasks.filter(
        (task) => task.status === "completed",
      ).length;

      return {
        success: true,
        message: "Your workspace summary is ready.",
        details: [
          `Total projects: ${workspace.projects.length}`,
          `Total tasks: ${workspace.tasks.length}`,
          `Pending tasks: ${pending}`,
          `Completed tasks: ${completed}`,
        ],
      };
    }

    default:
      return {
        success: false,
        errorCode: "UNKNOWN_INTENT",
        message:
          "I couldn't understand that command.",
        details: [
          "Create a project called DataPilot",
          "Show all my pending tasks",
          "Add a high-priority task called Design the homepage",
        ],
        recoverySuggestion:
          "Try rephrasing your request using one of the supported examples.",
      };
  }
}
