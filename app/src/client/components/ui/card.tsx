import * as React from "react";

import { cn } from "@/client/utils/cn";
import { LucideIcon } from "lucide-react";
import { cva, VariantProps } from "class-variance-authority";

export const cardVariants = cva(
  "relative flex flex-col gap-3 rounded-xl border text-card-foreground shadow-sm",
  {
    variants: {
      variant: {
        default: "border-zinc-800/40 bg-zinc-800/95",
        salesforce: "border-zinc-800/50 bg-zinc-800",
        destructive: "border-red-800 bg-red-950/60",
        animated:
          "border-zinc-800/50 bg-zinc-800/95 hover:shadow-lg transition-all duration-300 hover:translate-y-[-2px]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(cardVariants({ variant, className }))}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm text-zinc-400", className)} {...props} />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

const CardSection = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    heading: React.ReactNode;
    icon?: LucideIcon;
  }
>(({ className, heading, icon: Icon, children, ...props }, ref) => (
  <div ref={ref} className={className} {...props}>
    <h2 className="mb-4 flex items-center border-b border-zinc-700 pb-3 text-lg font-medium">
      {Icon && (
        <div className="mr-3 rounded-full bg-white/15 p-1.5 shadow-inner ring-1 ring-white/25 backdrop-blur-sm">
          <Icon className="h-4 w-4 text-white" />
        </div>
      )}
      {heading}
    </h2>
    {children}
  </div>
));
CardSection.displayName = "CardSection";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardSection,
};
