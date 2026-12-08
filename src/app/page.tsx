
"use client";

import { useState } from "react";

const features = [
  {
    number: "01",
    title: "Projects",
    description: "Create, organize and manage all your projects.",
    icon: "▦",
  },
  {
    number: "02",
    title: "Tasks",
    description: "Track priorities, deadlines and progress.",
    icon: "✓",
  },
  {
    number: "03",
    title: "Activity History",
    description: "Review executed actions and workflow results.",
    icon: "↗",
  },
];

const examples = [
  "Create a project called DataPilot",
  "Show all my pending tasks",
  "Add a high-priority task for tomorrow",
];

export default function Home() {
  const [command, setCommand] = useState("");

  function handleGenerate() {
    if (!command.trim()) {
      alert("Please enter a command first.");
      return;
    }

    alert("Your command: " + command + "\n\nWorkflow execution will be connected in the next step.");
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#183c32]">
      <nav className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8ebe6] bg-white/95 px-6 py-5 backdrop-blur md:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183c32] text-lg font-bold text-white">
            F
          </div>
          <span className="text-xl font-bold tracking-tight">
            FlowPilot<span className="text-emerald-600">.</span>
          </span>
        </div>

        <div className="hidden items-center gap-8 text-sm font-medium text-gray-500 md:flex">
          <a href="/dashboard" className="text-[#183c32]">Workspace</a>
          <a href="#features" className="transition hover:text-emerald-700">Features</a>
          <a href="#activity" className="transition hover:text-emerald-700">Activity</a>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-gray-400 sm:block">My Workspace</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2eee5] text-sm font-bold">
            G
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:px-10 md:pt-24">
        <div className="mb-12 max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            INTELLIGENT WORKFLOW AUTOMATION
          </div>

          <h1 className="text-5xl font-semibold leading-[1.12] tracking-tight md:text-7xl">
            Your intent.
            <br />
            <span className="text-emerald-700">Our execution.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-gray-500 md:text-lg">
            Stop navigating endless menus. Simply describe what you want to
            accomplish, and FlowPilot turns your instructions into actionable
            workflows.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#e4e9e3] bg-white shadow-[0_15px_55px_rgba(24,60,50,0.06)]">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5 md:px-8">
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

          <div className="p-6 md:p-8">
            <textarea
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="I want to create a new project called DataPilot and add three tasks with a deadline of December 10..."
              className="min-h-40 w-full resize-y rounded-2xl border border-gray-200 bg-[#fafbf9] p-5 text-sm leading-7 text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
            />

            <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <p className="text-xs text-gray-400">
                Be specific. FlowPilot will interpret your intent.
              </p>

              <button
                onClick={handleGenerate}
                className="rounded-xl bg-[#183c32] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-800"
              >
                Generate workflow <span className="ml-2">→</span>
              </button>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Try an example
              </p>
              <div className="flex flex-wrap gap-2">
                {examples.map((example) => (
                  <button
                    key={example}
                    onClick={() => setCommand(example)}
                    className="rounded-full border border-gray-200 px-4 py-2 text-xs text-gray-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    + {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section id="features" className="mt-16">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                YOUR WORKSPACE
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Everything in one place.
              </h2>
            </div>
            <span className="hidden text-xs text-gray-400 sm:block">
              Built for clarity and control
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="group rounded-2xl border border-[#e5e9e3] bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf2eb] text-xl text-emerald-800">
                    {feature.icon}
                  </span>
                  <span className="text-xs text-gray-300">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-7 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="activity" className="mt-12 rounded-2xl bg-[#eaf1eb] p-7 md:p-9">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            THE FLOWPILOT APPROACH
          </p>
          <h2 className="mt-3 text-2xl font-semibold">
            From instruction to execution.
          </h2>
          <div className="mt-7 grid gap-5 text-sm text-gray-600 sm:grid-cols-4">
            {["Understand intent", "Generate workflow", "Validate permissions", "Execute and verify"].map(
              (step, index) => (
                <div key={step} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#183c32] text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span className="font-medium">{step}</span>
                </div>
              )
            )}
          </div>
        </section>

        <footer className="mt-16 flex flex-col justify-between gap-3 border-t border-gray-200 pt-7 text-xs text-gray-400 sm:flex-row">
          <p>© 2026 FlowPilot. Intent-based workflow automation.</p>
          <p>Designed for smarter work.</p>
        </footer>
      </section>
    </main>
  );
}
