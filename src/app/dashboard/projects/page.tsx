
"use client";

import { useEffect, useState } from "react";
import {
  loadWorkspace,
  type Project,
  type Task,
} from "@/lib/workspaceStore";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const workspace = loadWorkspace();
    setProjects(workspace.projects);
    setTasks(workspace.tasks);
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
        Workspace
      </p>

      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Projects
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        View your projects and track their associated tasks.
      </p>

      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold">All Projects</h2>
          <span className="rounded-full bg-[#eaf3ec] px-3 py-1 text-xs font-semibold text-emerald-800">
            {projects.length} projects
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="font-medium">No projects yet</p>
            <p className="mt-2 text-sm text-gray-400">
              Create a project using the Command Center.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((project) => {
              const projectTasks = tasks.filter(
                (task) => task.projectId === project.id,
              );

              const pendingCount = projectTasks.filter(
                (task) => task.status === "pending",
              ).length;

              const completedCount = projectTasks.filter(
                (task) => task.status === "completed",
              ).length;

              return (
                <article
                  key={project.id}
                  className="rounded-2xl border border-[#e5e9e3] bg-white p-6 shadow-[0_8px_30px_rgba(24,60,50,0.04)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf3ec] text-lg font-bold text-[#183c32]">
                    {project.name.charAt(0).toUpperCase()}
                  </div>

                  <h3 className="mt-4 text-lg font-semibold">
                    {project.name}
                  </h3>

                  <p className="mt-2 text-xs text-gray-400">
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-[#f7f8f5] p-3">
                      <p className="text-xs text-gray-400">Total</p>
                      <p className="mt-1 text-xl font-semibold">
                        {projectTasks.length}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f7f8f5] p-3">
                      <p className="text-xs text-gray-400">Pending</p>
                      <p className="mt-1 text-xl font-semibold text-emerald-800">
                        {pendingCount}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f7f8f5] p-3">
                      <p className="text-xs text-gray-400">Completed</p>
                      <p className="mt-1 text-xl font-semibold text-gray-600">
                        {completedCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold">Project Tasks</h4>

                    {projectTasks.length === 0 ? (
                      <p className="mt-3 text-xs text-gray-400">
                        No tasks linked to this project yet.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {projectTasks.map((task) => (
                          <div
                            key={task.id}
                            className="flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p
                                className={`truncate text-sm font-medium ${
                                  task.status === "completed"
                                    ? "text-gray-400 line-through"
                                    : "text-[#183c32]"
                                }`}
                              >
                                {task.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {task.priority} priority
                              </p>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                                task.status === "completed"
                                  ? "bg-gray-100 text-gray-600"
                                  : "bg-[#eaf3ec] text-emerald-800"
                              }`}
                            >
                              {task.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
