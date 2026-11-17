import { cn } from "@/client/utils/cn";

const sizeMap = {
  xs: "0.75rem",
  sm: "1rem",
  md: "1.5rem",
  lg: "2rem",
  xl: "3rem",
};

type SpinnerSize = keyof typeof sizeMap | number;

export interface ISVGProps extends React.SVGProps<SVGSVGElement> {
  size?: SpinnerSize;
  className?: string;
}

export const Spinner = ({ size = 24, className, ...props }: ISVGProps) => {
  const sizeValue =
    size in sizeMap ? sizeMap[size as keyof typeof sizeMap] : size;
  const strokeWidth = size === "xl" || size === "lg" ? 1.5 : 2;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={sizeValue}
      height={sizeValue}
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("animate-spin", className)}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
};
