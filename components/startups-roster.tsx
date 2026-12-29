"use client"

import { ArrowUpRightIcon } from "@/components/ui/arrow-up-right"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { StartupCategory, StartupEntry } from "@/lib/startups"
import { workDetails } from "@/lib/work"
import { useState } from "react"

type RosterEntry = StartupEntry & { logoUrl?: string | null }

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export function StartupsRoster({
  groups,
}: {
  groups: Array<{ label: StartupCategory | string; entries: RosterEntry[] }>
}) {
  const [active, setActive] = useState<RosterEntry | null>(null)
  const detail = active?.slug ? workDetails[active.slug] : undefined

  return (
    <>
      <div className="mt-12 space-y-10">
        {groups.map((group) => (
          <section
            key={group.label}
            className="rounded-3xl border border-[#141414]/[0.10] bg-white/80 p-4 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#2E2D2A]">
                {group.label}
              </h3>
              <span className="h-px flex-1 bg-gradient-to-r from-[#141414]/[0.14] to-transparent" aria-hidden="true" />
              <span className="text-xs tabular-nums text-[#78756E]">{group.entries.length}</span>
            </div>
            <ul className="mt-4 divide-y divide-[#141414]/[0.08]">
              {group.entries.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => setActive(entry)}
                    className="flex w-full items-start gap-4 py-4 text-left transition-colors hover:bg-[#F6F5F0]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 sm:items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-orange-500/30 bg-[#F6F5F0] text-xs font-semibold text-[#141414]"
                    >
                      {initials(entry.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[#141414] sm:text-base">
                        {entry.name}
                      </span>
                      <span className="mt-1 block truncate text-sm text-[#5C5A55]">{entry.note}</span>
                      <span className="mt-1 block text-xs text-[#78756E]">
                        {entry.service} · {entry.region} · {entry.slug ? "Case study" : "Private"}
                      </span>
                    </span>
                    <ArrowUpRightIcon
                      size={16}
                      className="mt-1 inline-flex shrink-0 items-center justify-center text-orange-600 sm:mt-0"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Dialog open={Boolean(active)} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-[#141414]/10 bg-[#F6F5F0] sm:max-w-lg">
          {active ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-semibold tracking-tight text-[#141414]">
                  {active.name}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-[#5C5A55]">
                  {active.note}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#78756E]">Role</dt>
                  <dd className="mt-1 text-[#141414]">{active.service}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#78756E]">Market</dt>
                  <dd className="mt-1 text-[#141414]">
                    {active.sector} · {active.region}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.14em] text-[#78756E]">Status</dt>
                  <dd className="mt-1 text-[#141414]">{active.slug ? "Public case study" : "Private engagement"}</dd>
                </div>
              </dl>
              {detail ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#78756E]">Highlights</p>
                  <ul className="mt-2 space-y-2 text-sm text-[#2E2D2A]">
                    {detail.outcomes.map((outcome) => (
                      <li key={outcome.label}>
                        <span className="font-medium text-[#141414]">
                          {outcome.value ? `${outcome.value} ` : ""}
                          {outcome.label}.
                        </span>{" "}
                        {outcome.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="flex flex-wrap gap-3">
                {active.slug ? (
                  <a
                    href={`/work/${active.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-4 py-2 text-sm font-semibold text-[#F6F5F0] transition-colors hover:bg-[#262626]"
                  >
                    View case study
                  </a>
                ) : null}
                {active.link ? (
                  <a
                    href={active.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141414]/15 bg-white px-4 py-2 text-sm font-semibold text-[#141414] transition-colors hover:border-orange-500/50"
                  >
                    Visit site
                  </a>
                ) : null}
                {!active.slug && !active.link && !active.pdf ? (
                  <a
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141414]/15 bg-white px-4 py-2 text-sm font-semibold text-[#141414] transition-colors hover:border-orange-500/50"
                  >
                    Start a project
                  </a>
                ) : null}
                {active.pdf ? (
                  <a
                    href={active.pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#141414]/15 bg-white px-4 py-2 text-sm font-semibold text-[#141414] transition-colors hover:border-orange-500/50"
                  >
                    Open case study (PDF)
                  </a>
                ) : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
