import { cn } from "@/lib/utils.js";

export const Card = ({ className, ...props }) => (
  <div className={cn("rounded-2xl border border-border bg-card text-card-foreground shadow-soft", className)} {...props} />
);
export const CardHeader = ({ className, ...props }) => <div className={cn("p-6 pb-3", className)} {...props} />;
export const CardTitle = ({ className, ...props }) => <h3 className={cn("font-display text-lg font-semibold", className)} {...props} />;
export const CardDescription = ({ className, ...props }) => <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
export const CardContent = ({ className, ...props }) => <div className={cn("p-6 pt-0", className)} {...props} />;
export const CardFooter = ({ className, ...props }) => <div className={cn("flex items-center p-6 pt-0", className)} {...props} />;

export const Badge = ({ className, variant = "default", ...props }) => {
  const v = {
    default: "bg-primary/10 text-primary",
    accent: "bg-accent/15 text-accent",
    warning: "bg-warning/15 text-warning-foreground",
    destructive: "bg-destructive/15 text-destructive",
    muted: "bg-muted text-muted-foreground",
  }[variant];
  return <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium", v, className)} {...props} />;
};
