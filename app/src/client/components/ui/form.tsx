import { cn } from "@/client/utils/cn";

// Description text or helper text for form fields
export const FormDescription = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn("text-muted-foreground text-xs leading-normal", className)}
    {...props}
  />
);
