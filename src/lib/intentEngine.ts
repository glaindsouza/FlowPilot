
export type Intent =
  | {
      action: "CREATE_PROJECT";
      projectName: string;
    }
  | {
      action: "ADD_TASK";
      taskName: string;
      priority: "high" | "medium" | "low";
    }
  | {
      action: "SHOW_PENDING_TASKS";
    }
  | {
      action: "COMPLETE_TASK";
      taskName: string;
    }
  | {
      action: "PROJECT_SUMMARY";
    }
  | {
      action: "CREATE_PROJECT_AND_ADD_TASK";
      projectName: string;
      taskName: string;
      priority: "high" | "medium" | "low";
    }
    | {
      action: "ADD_TASK_TO_PROJECT";
      projectName: string;
      taskName: string;
      priority: "high" | "medium" | "low";
    }
  | {
      action: "UNKNOWN";
      clarificationQuestion?: string;
    };

export type WorkflowStep = {
  id: number;
  title: string;
  description: string;
};

export type WorkflowPreview = {
  intent: Intent;
  title: string;
  description: string;
  steps: WorkflowStep[];
  requiresApproval: boolean;
};

export function understandIntent(command: string): Intent {
  const text = command.trim();
    // Detect a request to create a project and add a task together.
  const combinedRequest = text.match(
    /create\s+(?:a\s+)?project\s+called\s+(.+?)\s+and\s+add\s+(?:a\s+)?(?:(high|medium|low)-priority\s+)?task\s+called\s+(.+)$/i
  );

  if (combinedRequest) {
    return {
      action: "CREATE_PROJECT_AND_ADD_TASK",
      projectName: combinedRequest[1].trim(),
      priority: (combinedRequest[2]?.toLowerCase() || "medium") as
        | "high"
        | "medium"
        | "low",
      taskName: combinedRequest[3].trim(),
    };
  }
    // Detect a request to add a task to an existing project.
  const existingProjectRequest = text.match(
    /add\s+(?:a\s+)?(?:(high|medium|low)-priority\s+)?task\s+called\s+["']?(.+?)["']?\s+to\s+project\s+["']?(.+?)["']?$/i
  );

  if (existingProjectRequest) {
    return {
      action: "ADD_TASK_TO_PROJECT",
      priority: (existingProjectRequest[1]?.toLowerCase() || "medium") as
        | "high"
        | "medium"
        | "low",
      taskName: existingProjectRequest[2].trim(),
      projectName: existingProjectRequest[3].trim(),
    };
  }
    // Detect incomplete requests and ask for missing information.
  if (/^create\s+(?:a\s+)?project(?:\s+called)?\s*$/i.test(text)) {
    return {
      action: "UNKNOWN",
      clarificationQuestion: "What would you like to name the project?",
    };
  }

  if (/^add\s+(?:a\s+)?(?:(?:high|medium|low)-priority\s+)?task\s*$/i.test(text)) {
    return {
      action: "UNKNOWN",
      clarificationQuestion: "What task would you like to add?",
    };
  }

  if (/^mark\s+(?:(?:the|a)\s+)?task(?:\s+as\s+completed)?\s*$/i.test(text)) {
    return {
      action: "UNKNOWN",
      clarificationQuestion: "Which task should I mark as completed?",
    };
  }

  const createProject = text.match(
    /create\s+(?:a\s+)?project\s+called\s+["']?(.+?)["']?$/i
  );

  if (createProject) {
    return {
      action: "CREATE_PROJECT",
      projectName: createProject[1].trim(),
    };
  }

  const addTask = text.match(
    /add\s+(?:a\s+)?(high|medium|low)?-?priority\s+task\s+called\s+["']?(.+?)["']?$/i
  );

  if (addTask) {
    return {
      action: "ADD_TASK",
      taskName: addTask[2].trim(),
      priority: (addTask[1]?.toLowerCase() || "medium") as
        | "high"
        | "medium"
        | "low",
    };
  }

  if (/show\s+(all\s+)?(my\s+)?(pending|open)\s+tasks/i.test(text)) {
    return { action: "SHOW_PENDING_TASKS" };
  }

  const completeTask = text.match(
     /mark\s+(?:(?:the|a)\s+task\s+(?:called\s+)?)?["']?(.+?)["']?\s+as\s+completed/i
  );

  if (completeTask) {
    return {
      action: "COMPLETE_TASK",
      taskName: completeTask[1].trim(),
    };
  }

  if (/project summary|generate summary/i.test(text)) {
    return { action: "PROJECT_SUMMARY" };
  }

  return { action: "UNKNOWN" };
}

export function generateWorkflowPreview(
  command: string,
): WorkflowPreview {
  const intent = understandIntent(command);

  switch (intent.action) {
        case "ADD_TASK_TO_PROJECT":
      return {
        intent,
        title: "Add task to existing project",
        description: `FlowPilot will add "${intent.taskName}" to the existing project "${intent.projectName}".`,
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the task name, priority and target project.",
          },
          {
            id: 2,
            title: "Find project",
            description: `Locate the existing project "${intent.projectName}".`,
          },
          {
            id: 3,
            title: "Validate permissions",
            description: "Check whether your role can add tasks.",
          },
          {
            id: 4,
            title: "Add task",
            description: `Add "${intent.taskName}" with ${intent.priority} priority to "${intent.projectName}".`,
          },
          {
            id: 5,
            title: "Record activity",
            description: "Save the action in workspace history.",
          },
        ],
        requiresApproval: true,
      };
          case "CREATE_PROJECT_AND_ADD_TASK":
      return {
        intent,
        title: "Create project and add task",
        description: `FlowPilot will create "${intent.projectName}" and add "${intent.taskName}" to your workspace.`,
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the project name and task details.",
          },
          {
            id: 2,
            title: "Validate permissions",
            description: "Check whether your role can create projects and tasks.",
          },
          {
            id: 3,
            title: "Create project",
            description: `Create the project "${intent.projectName}".`,
          },
          {
            id: 4,
            title: "Add task",
            description: `Add "${intent.taskName}" with ${intent.priority} priority.`,
          },
          {
            id: 5,
            title: "Record activity",
            description: "Save both actions in workspace history.",
          },
        ],
        requiresApproval: true,
      };
    case "CREATE_PROJECT":
      return {
        intent,
        title: "Create a new project",
        description: `FlowPilot will create a project named "${intent.projectName}".`,
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the project name from your command.",
          },
          {
            id: 2,
            title: "Validate permissions",
            description: "Check whether your role can create projects.",
          },
          {
            id: 3,
            title: "Create project",
            description: `Add "${intent.projectName}" to your workspace.`,
          },
          {
            id: 4,
            title: "Record activity",
            description: "Save the action in workspace history.",
          },
        ],
        requiresApproval: true,
      };

    case "ADD_TASK":
      return {
        intent,
        title: "Add a new task",
        description: `FlowPilot will add "${intent.taskName}" with ${intent.priority} priority.`,
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the task name and priority.",
          },
          {
            id: 2,
            title: "Validate permissions",
            description: "Check whether your role can add tasks.",
          },
          {
            id: 3,
            title: "Add task",
            description: `Create "${intent.taskName}" with ${intent.priority} priority.`,
          },
          {
            id: 4,
            title: "Record activity",
            description: "Save the action in workspace history.",
          },
        ],
        requiresApproval: true,
      };

    case "SHOW_PENDING_TASKS":
      return {
        intent,
        title: "View pending tasks",
        description: "FlowPilot will retrieve all pending workspace tasks.",
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the request to view pending tasks.",
          },
          {
            id: 2,
            title: "Validate permissions",
            description: "Check whether your role can view tasks.",
          },
          {
            id: 3,
            title: "Retrieve tasks",
            description: "Display all tasks that are still pending.",
          },
        ],
        requiresApproval: false,
      };

    case "COMPLETE_TASK":
      return {
        intent,
        title: "Complete a task",
        description: `FlowPilot will mark "${intent.taskName}" as completed.`,
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the task to be completed.",
          },
          {
            id: 2,
            title: "Validate permissions",
            description: "Check whether your role can manage tasks.",
          },
          {
            id: 3,
            title: "Update task",
            description: `Mark "${intent.taskName}" as completed.`,
          },
          {
            id: 4,
            title: "Record activity",
            description: "Save the action in workspace history.",
          },
        ],
        requiresApproval: true,
      };

    case "PROJECT_SUMMARY":
      return {
        intent,
        title: "Generate project summary",
        description: "FlowPilot will calculate a summary of your workspace.",
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: "Identify the summary request.",
          },
          {
            id: 2,
            title: "Validate permissions",
            description: "Check whether your role can view workspace data.",
          },
          {
            id: 3,
            title: "Generate summary",
            description: "Calculate project and task statistics.",
          },
        ],
        requiresApproval: false,
      };

       default:
      return {
        intent,
        title: intent.clarificationQuestion
          ? "More information needed"
          : "Unable to understand request",
        description: intent.clarificationQuestion
          ? intent.clarificationQuestion
          : "Try using one of the supported commands.",
        steps: [
          {
            id: 1,
            title: "Interpret request",
            description: intent.clarificationQuestion
              ? "FlowPilot identified an incomplete request."
              : "The request did not match a supported action.",
          },
          {
            id: 2,
            title: "Request clarification",
            description: intent.clarificationQuestion
              ? "Waiting for the missing information before proceeding."
              : "Try rephrasing your request.",
          },
        ],
        requiresApproval: false,
      };
  }
}
