import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-lg border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#9C948B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/30 focus-visible:border-[#9A3412] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[88px] w-full rounded-lg border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#9C948B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412]/30 focus-visible:border-[#9A3412] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Input, Textarea };
