import * as React from "react";

import { cn } from "@/client/utils/cn";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "focus:border-foreground/30 bg-input placeholder:text-muted-foreground focus-visible:ring-border/10 flex min-h-[60px] w-full rounded-md border px-4 py-3.5 text-base shadow-sm outline-none transition-all focus-visible:outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
