import React from "react";

export type TitleHeaderProps = {
  title?: string;
  subtext?: string;
  nextToTitle?: React.ReactNode;
  className?: string;
  titleClassName?: string;
  subtextClassName?: string;
  isLine?: boolean;
};

export function TitleHeader({
  title,
  subtext,
  nextToTitle,
  className,
  titleClassName,
  subtextClassName,
  isLine = true,
}: TitleHeaderProps) {
  return (
    <div
      className={`relative min-h-[144px] w-full bg-[#050507] px-8 pb-4 pt-6 ${className}`}>
      <div className="flex items-center gap-3">
        <h1
          className={`text-4xl font-bold tracking-tight ${titleClassName ? titleClassName : "text-gradient"}`}>
          {title}
        </h1>
        {nextToTitle && (
          <div className="flex items-center gap-2">{nextToTitle}</div>
        )}
      </div>
      {isLine && (
        <div className="mb-4 mt-3 h-[3px] w-[60px] bg-gradient-to-r from-white/70 to-transparent"></div>
      )}
      {subtext && (
        <p
          className={`mt-3 w-full pl-0 pr-8 leading-relaxed ${subtextClassName ? subtextClassName : "subtext-gradient"}`}>
          {subtext}
        </p>
      )}
    </div>
  );
}
