import { cn } from "@/client/utils/cn";
import { HTMLAttributes } from "react";

export const ElegantDivider = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn(
        "relative overflow-hidden text-center",
        "from-transparent to-white/15 before:absolute before:left-0 before:top-1/2 before:h-px before:w-[calc(50%-30px)] before:bg-gradient-to-r before:content-['']",
        "from-transparent to-white/15 after:absolute after:right-0 after:top-1/2 after:h-px after:w-[calc(50%-30px)] after:bg-gradient-to-l after:content-['']",
        className,
      )}
      {...props}
    />
  );
};
