import { cn } from "@/lib/utils.js";

const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  accent: "bg-accent text-accent-foreground hover:bg-accent/90 shadow-glow",
  outline: "border border-border bg-transparent hover:bg-muted",
  ghost: "bg-transparent hover:bg-muted",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  gradient: "bg-gradient-accent text-accent-foreground border-0 shadow-glow hover:opacity-90",
};
const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10",
};

export function Button({ as: As = "button", variant = "default", size = "md", className, children, ...props }) {
  return (
    <As
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-all disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-ring/40",
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {children}
    </As>
  );
}
