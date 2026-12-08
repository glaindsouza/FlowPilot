
"use client";

import { useEffect, useState } from "react";
import {
  loadWorkspace,
  type Task,
  type Project,
} from "@/lib/workspaceStore";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    const workspace = loadWorkspace();
    setTasks(workspace.tasks);
    setProjects(workspace.projects);
  }, []);

  const pending = tasks.filter((task) => task.status === "pending");
  const completed = tasks.filter((task) => task.status === "completed");

  function getProjectName(projectId?: string) {
    if (!projectId) return "Unassigned task";

    const project = projects.find((item) => item.id === projectId);

    return project ? project.name : "Project unavailable";
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
        Workspace
      </p>

      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Tasks
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        Track your tasks, priorities, project associations and completion status.
      </p>

      <section className="mt-8 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#e5e9e3] bg-white p-5">
          <p className="text-xs text-gray-400">Pending tasks</p>
          <p className="mt-2 text-3xl font-semibold">{pending.length}</p>
        </div>

        <div className="rounded-2xl border border-[#e5e9e3] bg-white p-5">
          <p className="text-xs text-gray-400">Completed tasks</p>
          <p className="mt-2 text-3xl font-semibold">{completed.length}</p>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-[#e5e9e3] bg-white p-6">
        <h2 className="font-semibold">All Tasks</h2>

        {tasks.length === 0 ? (
          <p className="mt-4 text-sm text-gray-400">
            No tasks created yet.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {tasks.map((task) => (
              <article
                key={task.id}
                className="flex flex-col gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3
                    className={`text-sm font-semibold ${
                      task.status === "completed"
                        ? "text-gray-400 line-through"
                        : "text-[#183c32]"
                    }`}
                  >
                    {task.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    Created {new Date(task.createdAt).toLocaleDateString()}
                  </p>

                  <p className="mt-2 text-xs font-medium text-emerald-700">
                    Project: {getProjectName(task.projectId)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#f5f6f3] px-3 py-1 text-xs text-gray-600">
                    {task.priority} priority
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      task.status === "completed"
                        ? "bg-gray-100 text-gray-600"
                        : "bg-[#eaf3ec] text-emerald-800"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
