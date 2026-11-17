import { ComponentProps } from "react";

type BorderShineProps = {
  borderColor?: string;
  shineColor?: string;
} & ComponentProps<"div">;

export function BorderShineTop({
  borderColor,
  shineColor,
  ...props
}: BorderShineProps) {
  const color = borderColor ?? "#4A5568";
  const shine = shineColor ?? "white";

  return (
    <div
      className="absolute -top-px left-1/2 h-px w-[85%] -translate-x-1/2 rounded-lg"
      style={{
        background: `linear-gradient(to right, ${color} 20%, ${shine}, ${color} 70%)`,
      }}
      {...props}
    />
  );
}

export function BorderShineBottom({
  borderColor,
  shineColor,
  ...props
}: BorderShineProps) {
  const color = borderColor ?? "#4A5568";
  const shine = shineColor ?? "white";

  return (
    <div
      className="absolute -bottom-px left-1/2 h-px w-[85%] -translate-x-1/2 rounded-lg"
      style={{
        background: `linear-gradient(to right, ${color} 40%, ${shine}, ${color} 90%)`,
      }}
      {...props}
    />
  );
}

/**
 * Adds a bottom and top border shine to the component
 * Add position="relative" to the parent
 * Add borderRadius="lg" to the parent
 * Add borderColor to the parent equal to the passed borderColor (default to gray.600)
 */
export function BorderShine(props: BorderShineProps) {
  return (
    <>
      <BorderShineTop {...props} />
      <BorderShineBottom {...props} />
    </>
  );
}
