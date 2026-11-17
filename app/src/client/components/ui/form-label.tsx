import { cn } from "@/client/utils/cn";
import { ComponentProps } from "react";

interface FormLabelProps extends ComponentProps<"label"> {
  isRequired?: boolean;
}

export const FormLabel = ({
  children,
  className,
  isRequired,
}: FormLabelProps) => {
  return (
    <label
      className={cn(
        "mb-3 me-3 block text-start text-sm font-medium text-[#cbcbcb]",
        className,
      )}>
      {children}
      {isRequired && <span className="ml-1 text-lg text-red-500">*</span>}
    </label>
  );
};
