
"use client";

import { useEffect, useState } from "react";
import {
  generateWorkflowPreview,
  type WorkflowPreview,
} from "@/lib/intentEngine";
import { executeIntent } from "@/lib/executeIntent";
import {
  loadWorkspace,
  type WorkspaceData,
} from "@/lib/workspaceStore";
import {
  checkPermission,
  type UserRole,
} from "@/lib/permissions";

const examples = [
  "Create a project called DataPilot",
  "Show all my pending tasks",
  "Add a high-priority task called Design the homepage",
  "Mark Design the homepage as completed",
  "Generate project summary",
];

const emptyWorkspace: WorkspaceData = {
  projects: [],
  tasks: [],
  activities: [],
};

export default function DashboardOverview() {
  const [command, setCommand] = useState("");
  const [notice, setNotice] = useState("");
  const [role, setRole] = useState<UserRole>("editor");
  const [awaitingClarification, setAwaitingClarification] =
  useState<"CREATE_PROJECT" | "ADD_TASK" | "COMPLETE_TASK" | null>(null);

  const [preview, setPreview] =
    useState<WorkflowPreview | null>(null);

  const [result, setResult] = useState<{
  success: boolean;
  message: string;
  details: string[];
  errorCode?: string;
  recoverySuggestion?: string;
} | null>(null);

  const [workspace, setWorkspace] =
    useState<WorkspaceData>(emptyWorkspace);

  useEffect(() => {
  setWorkspace(loadWorkspace());

  const params = new URLSearchParams(window.location.search);
  const incomingCommand = params.get("command");

  if (incomingCommand) {
    setCommand(incomingCommand);
    setPreview(generateWorkflowPreview(incomingCommand));

    window.history.replaceState({}, "", "/dashboard");
  }
}, []);

  function handleGenerate() {
  if (!command.trim()) {
    setNotice("Please enter a command first.");
    setPreview(null);
    setResult(null);
    return;
  }

  let finalCommand = command.trim();

  // Complete the previous request using the user's answer.
  if (awaitingClarification) {
    if (awaitingClarification === "CREATE_PROJECT") {
      finalCommand = `Create a project called ${finalCommand}`;
    } else if (awaitingClarification === "ADD_TASK") {
      finalCommand = `Add a task called ${finalCommand}`;
    } else if (awaitingClarification === "COMPLETE_TASK") {
      finalCommand = `Mark ${finalCommand} as completed`;
    }

    setAwaitingClarification(null);
  }

  const workflow = generateWorkflowPreview(finalCommand);

  setPreview(workflow);
  setResult(null);
  setNotice("");

  // Remember what information FlowPilot needs.
  if (workflow.intent.action === "UNKNOWN") {
    if (workflow.intent.clarificationQuestion?.includes("name the project")) {
      setAwaitingClarification("CREATE_PROJECT");
    } else if (workflow.intent.clarificationQuestion?.includes("task would you like to add")) {
      setAwaitingClarification("ADD_TASK");
    } else if (workflow.intent.clarificationQuestion?.includes("Which task")) {
      setAwaitingClarification("COMPLETE_TASK");
    }
  }
}
  function handleApprove() {
    if (!preview || preview.intent.action === "UNKNOWN") return;

    const executionResult = executeIntent(preview.intent, role);

    setResult(executionResult);
    setPreview(null);
    setWorkspace(loadWorkspace());
    setCommand("");
  }

  function handleCancel() {
    setPreview(null);
    setResult(null);
    setNotice("Workflow cancelled. No action was performed.");
  }

  const permissionAllowed = preview
    ? checkPermission(role, preview.intent.action)
    : false;

  const pendingCount = workspace.tasks.filter(
    (task) => task.status === "pending",
  ).length;

  const completedCount = workspace.tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const stats = [
    { label: "Projects", value: workspace.projects.length },
    { label: "Open tasks", value: pendingCount },
    { label: "Completed", value: completedCount },
    { label: "Actions today", value: workspace.activities.length },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Overview
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          What would you like to get done?
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Describe your goal. FlowPilot will plan, validate and run it.
        </p>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#e5e9e3] bg-white p-5 shadow-[0_8px_30px_rgba(24,60,50,0.04)]"
          >
            <p className="text-xs font-medium text-gray-400">
              {stat.label}
            </p>
            <p className="mt-3 text-3xl font-semibold">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 overflow-hidden rounded-3xl border border-[#e4e9e3] bg-white shadow-[0_15px_55px_rgba(24,60,50,0.06)]">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="font-semibold">Command Center</h2>
            <p className="mt-1 text-xs text-gray-400">
              Tell FlowPilot what you need.
            </p>
          </div>

          <span className="rounded-full bg-[#eaf3ec] px-3 py-2 text-[10px] font-bold tracking-wider text-emerald-800">
            NATURAL LANGUAGE
          </span>
        </div>

        <div className="p-6">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#183c32]">
                Current user role
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Switch roles to test permission controls.
              </p>
            </div>

            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value as UserRole);
                setPreview(null);
                setResult(null);
                setNotice("");
              }}
              className="rounded-xl border border-gray-200 bg-[#fafbf9] px-4 py-2.5 text-sm font-medium text-[#183c32] outline-none focus:border-emerald-500"
            >
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>

          <div className="mb-4 rounded-xl bg-[#f7f8f5] px-4 py-3">
            <p className="text-xs text-gray-500">
              Active role:{" "}
              <span className="font-semibold capitalize text-[#183c32]">
                {role}
              </span>
              {role === "admin" && " - Full access"}
              {role === "editor" && " - Can create and manage tasks"}
              {role === "viewer" && " - Read-only access"}
            </p>
          </div>

          <textarea
            value={command}
            onChange={(e) => {
              setCommand(e.target.value);
              setPreview(null);
              setResult(null);
              setNotice("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleGenerate();
              }
            }}
            placeholder={
  awaitingClarification
    ? "Enter your answer here..."
    : "Describe what you want FlowPilot to do..."
}
            className="min-h-32 w-full resize-y rounded-2xl border border-gray-200 bg-[#fafbf9] p-5 text-sm leading-7 text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
          />

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-400">
  {notice || (preview ? "Workflow generated. Review the steps below before execution." : "Enter a command to get started.")}
</p>

            <button
              onClick={handleGenerate}
              className="rounded-xl bg-[#183c32] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              {awaitingClarification
  ? "Submit answer →"
  : preview
    ? "Update workflow →"
    : "Generate workflow →"}
            </button>
          </div>

          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Try an example
            </p>

            <div className="flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  onClick={() => {
                    setCommand(example);
                    setNotice("");
                    setPreview(null);
                    setResult(null);
                  }}
                  className="rounded-full border border-gray-200 px-4 py-2 text-xs text-gray-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  + {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {preview && (
  <section className="mt-6 rounded-2xl border border-[#dce8dd] bg-white p-6 shadow-sm">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {preview.intent.action === "UNKNOWN"
            ? "Clarification required"
            : "Workflow preview"}
        </p>

        <h2 className="mt-1 text-xl font-semibold text-[#183c32]">
          {preview.title}
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {preview.description}
        </p>
      </div>

      <span className="w-fit rounded-full bg-[#eaf3ec] px-3 py-2 text-xs font-semibold text-emerald-800">
        {preview.intent.action}
      </span>
    </div>

    {preview.intent.action === "UNKNOWN" ? (
      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-900">
          FlowPilot needs more information
        </p>
        <p className="mt-2 text-sm text-amber-800">
          {preview.intent.clarificationQuestion ||
            "Please rephrase your request using one of the supported commands."}
        </p>

        <button
          onClick={() => {
            setCommand("");
            setPreview(null);
            setNotice("");
          }}
          className="mt-4 rounded-xl bg-[#183c32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Enter more details
        </button>
      </div>
    ) : (
      <>
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-[#183c32]">
            Planned execution steps
          </h3>

          <div className="mt-4 space-y-3">
            {preview.steps.map((step) => (
              <div
                key={step.id}
                className="flex gap-3 rounded-xl bg-[#f7f8f5] p-4"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e2eee4] text-xs font-bold text-emerald-800">
                  {step.id}
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#183c32]">
                    {step.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                permissionAllowed ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            <p className="text-sm font-semibold text-[#183c32]">
              Permission validation
            </p>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            {permissionAllowed
              ? `The ${role} role is authorised to perform this action.`
              : `The ${role} role is not authorised to perform this action.`}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={handleCancel}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            Cancel workflow
          </button>

          <button
            onClick={handleApprove}
            disabled={!permissionAllowed}
            className="rounded-xl bg-[#183c32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {preview.requiresApproval
              ? "Approve and execute →"
              : "Execute workflow →"}
          </button>
        </div>
      </>
    )}
  </section>
)}
      {result && (
  <section className="mt-6 rounded-2xl border border-[#e4e9e3] bg-white p-6 shadow-sm">
    <div className="flex items-center gap-2">
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          result.success ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      <h2 className="font-semibold">
        {result.success ? "Workflow executed" : "Workflow not completed"}
      </h2>
    </div>

    <p className="mt-3 text-sm text-gray-700">
      {result.message}
    </p>

    {result.errorCode && (
      <p className="mt-3 text-xs font-semibold text-red-600">
        Error code: {result.errorCode}
      </p>
    )}

    <ul className="mt-4 space-y-2">
      {result.details.map((detail, index) => (
        <li
          key={index}
          className="rounded-lg bg-[#f7f8f5] px-4 py-2 text-sm text-gray-600"
        >
          {detail}
        </li>
      ))}
    </ul>

    {result.recoverySuggestion && (
      <div className="mt-4 rounded-xl border border-emerald-100 bg-[#f2f8f2] p-4">
        <p className="text-sm font-semibold text-[#183c32]">
          Suggested next step
        </p>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          {result.recoverySuggestion}
        </p>
      </div>
    )}
  </section>
)}

      <section className="mt-8 rounded-2xl border border-[#e4e9e3] bg-white p-6">
        <h2 className="font-semibold">Recent Projects</h2>

        {workspace.projects.length === 0 ? (
          <p className="mt-4 text-sm text-gray-400">
            No projects created yet. Try creating one using the Command Center.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {workspace.projects.map((project) => (
              <div
                key={project.id}
                className="rounded-xl border border-gray-100 p-4"
              >
                <p className="font-medium">{project.name}</p>
                <p className="mt-1 text-xs text-gray-400">
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-[#e4e9e3] bg-white p-6">
        <h2 className="font-semibold">Recent Activity</h2>

        {workspace.activities.length === 0 ? (
          <p className="mt-4 text-sm text-gray-400">
            No activity yet. Your executed workflows will appear here.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {workspace.activities.slice(0, 8).map((activity) => (
              <div
                key={activity.id}
                className="flex flex-col gap-1 border-b border-gray-100 pb-3 last:border-0"
              >
                <p className="text-sm text-gray-700">
                  {activity.message}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(activity.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
