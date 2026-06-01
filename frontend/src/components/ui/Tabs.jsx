import { useEffect, useState } from "react";
import { cn } from "@/lib/utils.js";

export function Tabs({ tabs, defaultValue, value, onValueChange, className }) {
  const [internal, setInternal] = useState(defaultValue || tabs[0]?.value);
  const active = value !== undefined ? value : internal;
  const setActive = (v) => { if (value === undefined) setInternal(v); onValueChange?.(v); };

  useEffect(() => { if (value !== undefined) setInternal(value); }, [value]);

  const current = tabs.find((t) => t.value === active);
  return (
    <div className={className}>
      <div className="mb-4 inline-flex rounded-lg bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setActive(t.value)}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition-all",
              active === t.value ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div>{current?.content}</div>
    </div>
  );
}
