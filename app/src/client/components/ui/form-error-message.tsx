import { cn } from "@/client/utils/cn";

export const FormErrorMessage = ({
  children,
  className,
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn("mt-2 flex items-center text-sm text-red-500", className)}>
      {children}
    </div>
  );
};
