"use client";

import type { LucideIcon } from "lucide-react";
import { Cpu, FlaskConical } from "lucide-react";
import { useSession } from "@/components/session-provider";
import type { Usage } from "@/lib/types";

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
  usage?: Usage | null;
}

export function ToolHeader({ icon: Icon, title, description, usage }: Props) {
  const { me } = useSession();
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cobalt text-white shadow-lift">
          <Icon className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-1.5 max-w-xl text-ink-soft">{description}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {me && (
          me.aiMode === "live" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-wash px-3 py-1.5 font-medium text-moss">
              <Cpu className="h-4 w-4" /> AI connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-wash px-3 py-1.5 font-medium text-[#8a5a00]">
              <FlaskConical className="h-4 w-4" /> Demo mode
            </span>
          )
        )}
        {usage && (
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-ink-soft">
            {usage.used} of {usage.limit} used today
          </span>
        )}
      </div>
    </div>
  );
}
