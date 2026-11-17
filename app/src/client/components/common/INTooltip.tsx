import {
  Tooltip as RadixTooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { TooltipProps as RadixTooltipProps } from "@radix-ui/react-tooltip";

type TooltipProps = {
  children: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  disabled?: boolean;
} & RadixTooltipProps;

function Tooltip({
  children,
  content,
  className,
  disabled,
  ...props
}: TooltipProps) {
  if (disabled) {
    return <>{children}</>;
  }

  return (
    <RadixTooltip {...props}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className={`bg-white text-black ${className}`}>
        {content}
      </TooltipContent>
    </RadixTooltip>
  );
}

export default Tooltip;
