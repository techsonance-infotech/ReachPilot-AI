import * as React from "react";

import { cn } from "@/client/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";

const inputVariants = cva(
  "focus:border-foreground/30 file:text-foreground focus-visible:ring-border/10 placeholder:text-muted-foreground flex h-12 w-full rounded-lg border border-input bg-background text-foreground px-4 py-4 text-base shadow-sm outline-none transition-all file:border-0 file:bg-transparent file:text-sm file:font-medium focus:outline-none focus-visible:outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "h-8 py-2",
        default: "h-12 py-4",
        md: "h-14 py-5",
        lg: "h-16 py-6",
        xl: "h-18 py-7",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export type InputProps = Omit<React.ComponentProps<"input">, "size"> & {
  size?: VariantProps<typeof inputVariants>["size"];
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, containerProps, type, size, ...props }, ref) => {
    return (
      <div className={cn("relative", containerProps?.className)}>
        <input
          type={type}
          className={cn(inputVariants({ size }), className)}
          ref={ref}
          {...props}
        />
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
