import React from "react";

type Props = {
  position?: string;
  color?: string;
  size?: number;
  className?: string;
};
const Loader = ({ position, color, size, className }: Props) => {
  return (
    <div
      className={`${position || "absolute"} flex h-full w-full items-center justify-center ${className}`}>
      <div className="flex items-center justify-center">
        <div
          className={`relative`}
          style={{ height: `${size || 24}px`, width: `${size || 24}px` }}>
          <div
            className="absolute h-full w-full animate-spin rounded-full border-[3px] border-transparent"
            style={{
              borderTopColor: color || "white",
              borderRightColor: color || "white",
              borderLeftColor: color || "white",
            }}></div>
        </div>
      </div>
    </div>
  );
};

export default Loader;
