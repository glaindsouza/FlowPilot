
import type { Intent } from "./intentEngine";

export type UserRole = "admin" | "editor" | "viewer";

const readOnlyActions = [
  "SHOW_PENDING_TASKS",
  "PROJECT_SUMMARY",
];

export function checkPermission(
  role: UserRole,
  action: Intent["action"],
): boolean {
  // Admin has full access.
  if (role === "admin") {
    return true;
  }

  // All roles can perform read-only actions.
  if (readOnlyActions.includes(action)) {
    return true;
  }

  // Editors can create projects and manage tasks.
  if (role === "editor") {
  return [
    "CREATE_PROJECT",
    "ADD_TASK",
    "COMPLETE_TASK",
    "CREATE_PROJECT_AND_ADD_TASK",
     "ADD_TASK_TO_PROJECT",
  ].includes(action);
}

  // Viewers cannot modify workspace data.
  return false;
}
