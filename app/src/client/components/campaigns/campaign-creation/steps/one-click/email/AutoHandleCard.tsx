import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Badge } from "@/client/components/ui/badge";

type AutoHandleCardProps = {
  title: string;
  description: string;
  badgeText: string;
  icon: React.ReactNode;
  color: "green" | "purple" | "blue" | "amber";
};

export function AutoHandleCard({
  title,
  description,
  badgeText,
  icon,
  color,
}: AutoHandleCardProps) {
  const colorClasses = {
    green: {
      card: "border-green-100/10 bg-green-50/10 hover:bg-green-50/15",
      title: "text-green-200",
      icon: "border-green-300/20 text-green-300",
    },
    purple: {
      card: "border-purple-100/10 bg-purple-50/10 hover:bg-purple-50/15",
      title: "text-purple-200",
      icon: "border-purple-300/20 text-purple-300",
    },
    blue: {
      card: "border-blue-100/10 bg-blue-50/10 hover:bg-blue-50/15",
      title: "text-blue-200",
      icon: "border-blue-300/20 text-blue-300",
    },
    amber: {
      card: "border-amber-100/10 bg-amber-50/10 hover:bg-amber-50/15",
      title: "text-amber-200",
      icon: "border-amber-300/20 text-amber-300",
    },
  };

  return (
    <Card
      className={`relative overflow-hidden border ${colorClasses[color].card} p-4 shadow-md transition-all`}>
      <CardHeader className="absolute left-0 right-0 top-0 flex !flex-row items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-2">
        <CardTitle
          className={`text-sm font-semibold tracking-wide ${colorClasses[color].title}`}>
          We'll auto handle
        </CardTitle>
        <Badge
          variant="outline"
          className="!mt-0 rounded-full border-none bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
          {badgeText}
        </Badge>
      </CardHeader>

      <CardContent className="mt-10 flex flex-col items-center !px-0 !pb-0 text-center">
        <div
          className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full border ${colorClasses[color].icon} bg-zinc-900 shadow-lg`}>
          {icon}
        </div>
        <p className="mb-2 text-base font-bold text-white">{title}</p>
        <p className="max-w-[90%] text-xs text-zinc-400">{description}</p>
      </CardContent>
    </Card>
  );
}
