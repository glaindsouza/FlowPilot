
"use client";

import { useEffect, useState } from "react";
import {
  loadWorkspace,
  type Activity,
} from "@/lib/workspaceStore";

export default function HistoryPage() {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    setActivities(loadWorkspace().activities);
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
        Workspace
      </p>

      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Activity History
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        Review actions executed through FlowPilot.
      </p>

      <section className="mt-8 rounded-2xl border border-[#e5e9e3] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Execution Log</h2>
          <span className="rounded-full bg-[#eaf3ec] px-3 py-1 text-xs font-semibold text-emerald-800">
            {activities.length} actions
          </span>
        </div>

        {activities.length === 0 ? (
          <p className="mt-6 text-sm text-gray-400">
            No actions recorded yet.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            {activities.map((activity, index) => (
              <div key={activity.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf3ec] text-sm font-semibold text-emerald-800">
                    ✓
                  </div>

                  {index !== activities.length - 1 && (
                    <div className="mt-2 min-h-8 w-px bg-gray-200" />
                  )}
                </div>

                <div className="flex-1 border-b border-gray-100 pb-5">
                  <p className="text-sm font-medium text-[#183c32]">
                    {activity.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {new Date(activity.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
