import * as React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-[#F2EFE9]", className)}
      {...props}
    />
  );
}

export function StatusBadge({
  dotColor = "#15803D",
  children,
  className,
}: {
  dotColor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#1C1917]",
        className
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      {children}
    </span>
  );
}
