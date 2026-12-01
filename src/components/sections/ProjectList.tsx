"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ProjectEntry from "./ProjectEntry";
import { ScrollTrigger, useGsapSetup } from "@/lib/motion";
import {
  AREAS,
  PLATFORMS,
  type Area,
  type Platform,
  type Project,
} from "@/lib/site";

type Option<K extends string> = { key: K | "all"; label: string; count: number };

/** Only offer filter values that at least one project actually has. */
function optionsFor<K extends string>(
  labels: Record<K, string>,
  values: K[],
): Option<K>[] {
  const present = (Object.keys(labels) as K[])
    .map((key) => ({
      key,
      label: labels[key],
      count: values.filter((v) => v === key).length,
    }))
    .filter((o) => o.count > 0);
  return [{ key: "all", label: "All", count: values.length }, ...present];
}

function FilterRow<K extends string>({
  label,
  options,
  value,
  onChange,
  allRef,
}: {
  label: string;
  options: Option<K>[];
  value: K | "all";
  onChange: (v: K | "all") => void;
  allRef?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <div
      role="group"
      aria-label={`Filter by ${label.toLowerCase()}`}
      className="grid grid-cols-[4.5rem_1fr] items-baseline gap-4 md:grid-cols-[3.5rem_1fr] md:gap-8"
    >
      {/* `.meta` is unlayered CSS and sets its own colour, so colour
          utilities paired with it need the important modifier to apply. */}
      <span className="meta text-faint!">{label}</span>
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        {options.map((o) => {
          const active = o.key === value;
          return (
            // The button carries the enlarged hit area (py-1.5 -my-1.5); the
            // underline lives on the inner span so it hugs its own label.
            <button
              key={o.key}
              ref={o.key === "all" ? allRef : undefined}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.key)}
              className={`meta -my-1.5 py-1.5 transition-colors duration-300 ${
                active ? "text-ink!" : "hover:text-ink!"
              }`}
            >
              <span
                className={`border-b pb-0.5 ${
                  active ? "border-ink" : "border-transparent"
                }`}
              >
                {o.label}
                <sup aria-hidden="true" className="ml-1 tabular-nums">
                  {String(o.count).padStart(2, "0")}
                </sup>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProjectList({ projects }: { projects: Project[] }) {
  const [area, setArea] = useState<Area | "all">("all");
  const [platform, setPlatform] = useState<Platform | "all">("all");
  const areaAllRef = useRef<HTMLButtonElement>(null);
  useGsapSetup();

  const areaOptions = useMemo(
    () => optionsFor(AREAS, projects.map((p) => p.area)),
    [projects],
  );
  const platformOptions = useMemo(
    () => optionsFor(PLATFORMS, projects.map((p) => p.platform)),
    [projects],
  );

  const visible = projects.filter(
    (p) =>
      (area === "all" || p.area === area) &&
      (platform === "all" || p.platform === platform),
  );

  // The list height changes when filtering, which moves every section below
  // it. Recompute scroll-trigger positions so their reveals still fire.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [area, platform]);

  return (
    <>
      <div className="mb-10 space-y-5 md:space-y-4">
        <FilterRow
          label="Area"
          options={areaOptions}
          value={area}
          onChange={setArea}
          allRef={areaAllRef}
        />
        <FilterRow
          label="Stack"
          options={platformOptions}
          value={platform}
          onChange={setPlatform}
        />
      </div>

      {/* One short announcement per filter change, instead of a live region
          that would read every re-mounted entry (or nothing on removal). */}
      <p role="status" className="sr-only">
        Showing {visible.length} of {projects.length} projects
      </p>

      <div className="border-t border-rule">
        {visible.map((p) => (
          <ProjectEntry key={p.index} project={p} />
        ))}

        {visible.length === 0 && (
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-rule py-8">
            <span className="prose-lede text-[0.9375rem]">
              Nothing matches both filters yet.
            </span>
            <button
              type="button"
              onClick={() => {
                setArea("all");
                setPlatform("all");
                // This button unmounts on clear; hand focus back to the filters.
                areaAllRef.current?.focus();
              }}
              className="meta link-wipe text-ink!"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </>
  );
}
