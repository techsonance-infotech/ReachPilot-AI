"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export type SidebarItemType = {
  icon: ReactNode;
  title: ReactNode;
  href: string;
  aliases?: string[];
};

type SidebarItemProps = {
  item: SidebarItemType;
  isCollapsed?: boolean;
  className?: string;
  textClassName?: string;
};

export const SidebarItem = ({
  item,
  isCollapsed,
  className,
  textClassName,
}: SidebarItemProps) => {
  const pathname = usePathname();

  const isInCurrentRoute =
    item.href === pathname ||
    (item.aliases && item.aliases.some((alias) => !!pathname?.match(alias)));

  return (
    <Link href={item.href} className="w-full">
      <div
        className={`group flex items-center gap-3.5 rounded-[6px] px-4 py-3 leading-[21px] text-[#b4b4bee6] duration-200 ease-in-out hover:text-[#dcdce6f2] ${isInCurrentRoute ? "bg-gradient-to-r from-[#181818] to-[#232323] !text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]" : "hover:bg-[#23232880]"} ${className}`}>
        {item?.icon && item.icon}
        {!isCollapsed && (
          <p
            className={`text-center text-sm transition-opacity duration-300 ${textClassName}`}>
            {item.title}
          </p>
        )}
      </div>
    </Link>
  );
};
