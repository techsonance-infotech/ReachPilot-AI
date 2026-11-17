import { cn } from "@/client/utils/cn";
import { cva, VariantProps } from "class-variance-authority";
import { ComponentProps } from "react";

const buttonVariants = cva(
  "relative inline-flex h-10 min-w-10 select-none appearance-none items-center justify-center whitespace-nowrap rounded-[0.375rem] bg-gray-100 pe-4 ps-4 align-middle text-base font-semibold leading-[1.2] text-gray-800 transition-all",
  {
    variants: {
      variant: {
        default: "",
        gradient: cn(
          "min-h-[4rem] overflow-hidden bg-[linear-gradient(to_right,#9E00FF,#0075FF)] text-xl text-white disabled:!bg-[linear-gradient(to_right,#9E00FF,#0075FF)]",
          "hover:scale-[1.01] hover:before:-right-full hover:before:opacity-100",
          "before:absolute before:right-[calc(100%+50px)] before:top-[-55%] before:z-0 before:h-[150%] before:w-[200px] before:rotate-[-70deg] before:bg-[linear-gradient(transparent_0,#ffffff9a_50%,transparent_100%)] before:opacity-0 before:transition-[.8s] before:ease-in-out before:content-['']",
        ),
        outline: "border border-gray-200 bg-transparent",
      },
      size: {
        sm: "h-8 min-w-8 text-sm pe-3 ps-3",
        default: "",
        lg: "h-12 min-w-12 text-lg pe-6 ps-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

interface ChakraButtonProps
  extends VariantProps<typeof buttonVariants>,
    ComponentProps<"button"> {}

export const ChakraButton = ({ className, ...props }: ChakraButtonProps) => {
  return (
    <button
      className={cn(buttonVariants({ variant: "default" }), className)}
      {...props}
    />
  );
};
