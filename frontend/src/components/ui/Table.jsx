import { cn } from "@/lib/utils.js";

export const Table = ({ className, ...props }) => (
  <div className="w-full overflow-auto"><table className={cn("w-full caption-bottom text-sm", className)} {...props} /></div>
);
export const THead = (p) => <thead className="border-b border-border bg-muted/40" {...p} />;
export const TBody = (p) => <tbody {...p} />;
export const TR = ({ className, ...p }) => <tr className={cn("border-b border-border transition-colors hover:bg-muted/40", className)} {...p} />;
export const TH = ({ className, ...p }) => <th className={cn("h-11 px-4 text-left align-middle text-xs font-semibold uppercase tracking-wider text-muted-foreground", className)} {...p} />;
export const TD = ({ className, ...p }) => <td className={cn("p-4 align-middle", className)} {...p} />;
