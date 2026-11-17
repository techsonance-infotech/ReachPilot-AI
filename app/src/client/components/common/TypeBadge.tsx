import { TagIcon } from "lucide-react";

interface TypeBadgeProps {
  type: string;
  platform?: "Email" | "LinkedIn" | string;
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({
  type,
  platform = "Email",
}) => {
  // Show more user-friendly display names for some campaign types
  const displayNames: Record<string, string> = {
    ABM: "Account-Based Marketing",
    basic: "One click",
    sales_navigator: "One click",
    LinkedIn: "One click",
  };

  const displayType = displayNames[type] || type;
  // For LinkedIn type, the platform is already part of the type
  const showPlatform = platform === "LinkedIn" || platform === "Email";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-xl border border-gray-500/20 px-2.5 py-0.5 text-xs font-medium text-gray-300`}>
      <TagIcon className="h-3 w-3" />
      {displayType}
      {showPlatform ? ` (${platform})` : ""}
    </span>
  );
};
