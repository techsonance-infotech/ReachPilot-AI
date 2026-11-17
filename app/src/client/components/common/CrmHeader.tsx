import React from "react";

export type CrmHeaderProps = {
  title: string;
  subtext?: string;
  actions?: React.ReactNode;
  search?: React.ReactNode;
  className?: string;
};

export function CrmHeader({
  title,
  subtext,
  actions,
  search,
  className = "",
}: CrmHeaderProps) {
  return (
    <div className={`w-full ${className}`}>
      {/* Main Header Container */}
      <div className="flex flex-col gap-6">
        {/* Title and Subtext Section */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            {title}
          </h1>
          {subtext && (
            <p className="max-w-3xl text-base leading-relaxed text-zinc-400">
              {subtext}
            </p>
          )}
        </div>

        {/* Search and Actions Row */}
        {(search || actions) && (
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between w-full">
            {/* Search Section */}
            {search && <div className="flex-shrink-0">{search}</div>}
            
            {/* Actions Section - Right Side */}
            {actions && (
              <div className="flex flex-shrink-0 flex-wrap items-center gap-3 min-w-0 overflow-hidden">
                {actions}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
