import { cn } from "@/client/utils/cn";
import { HTMLAttributes } from "react";

export const PageHeading = ({
  className,
  children,
}: HTMLAttributes<HTMLHeadingElement>) => (
  <div className={cn("relative w-full", className)}>
    <h1 className="bg-gradient-to-r from-white to-[#aaa] bg-clip-text text-4xl font-bold tracking-tight text-transparent drop-shadow-sm">
      {children}
    </h1>
    <div className="my-3 h-[3px] w-[60px] rounded-[3px] bg-gradient-to-r from-white/70 to-white/10"></div>
  </div>
);
