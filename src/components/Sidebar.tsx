
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview", icon: "◧" },
  { href: "/dashboard/projects", label: "Projects", icon: "▦" },
  { href: "/dashboard/tasks", label: "Tasks", icon: "✓" },
  { href: "/dashboard/history", label: "History", icon: "↗" },
  
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-b border-[#e8ebe6] bg-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex h-full flex-col p-4 md:p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183c32] text-lg font-bold text-white">
            F
          </div>
          <span className="text-xl font-bold tracking-tight">
            FlowPilot<span className="text-emerald-600">.</span>
          </span>
        </Link>

        <nav className="mt-4 flex gap-1 overflow-x-auto md:mt-10 md:flex-col">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#eaf3ec] text-[#183c32]"
                    : "text-gray-500 hover:bg-[#f3f6f2] hover:text-[#183c32]"
                }`}
              >
                <span className="w-4 text-center">{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden rounded-2xl border border-[#e4e9e3] bg-[#fafbf9] p-4 md:block">
          <p className="text-xs font-semibold text-[#183c32]">Guest session</p>
          <p className="mt-1 text-xs leading-5 text-gray-400">
            Login and roles are added in the next phase.
          </p>
        </div>
      </div>
    </aside>
  );
}
