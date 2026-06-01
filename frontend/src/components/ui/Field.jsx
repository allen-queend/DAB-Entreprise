import { cn } from "@/lib/utils.js";

export const Input = ({ className, ...props }) => (
  <input
    className={cn("h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40 disabled:opacity-50", className)}
    {...props}
  />
);

export const Textarea = ({ className, ...props }) => (
  <textarea
    className={cn("min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40", className)}
    {...props}
  />
);

export const Label = ({ className, ...props }) => (
  <label className={cn("mb-1.5 block text-sm font-medium text-foreground", className)} {...props} />
);

export const Select = ({ className, children, ...props }) => (
  <select
    className={cn("h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40", className)}
    {...props}
  >
    {children}
  </select>
);
